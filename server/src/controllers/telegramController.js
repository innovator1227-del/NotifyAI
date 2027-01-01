import crypto from "crypto";
import TelegramConnection from "../models/Telegram.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import {
  sendTelegramMessage,
  telegramRequest,
} from "../services/telegramService.js";
import {
  applyUserPreferences,
  draftReply,
  triageNotification,
} from "../services/aiService.js";
import mongoose from "mongoose";
import { emitNewNotification } from "../socket/socket.js";

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

// Generate a temporary Telegram connection link.

const createTelegramLink = async (req, res, next) => {
  try {
    const botUsername = process.env.TELEGRAM_BOT_USERNAME?.replace(/^@/, "");

    if (!botUsername) {
      return res.status(500).json({
        message: "TELEGRAM_BOT_USERNAME is not configured",
      });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashToken(token);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await TelegramConnection.findOneAndUpdate(
      { user: req.userId },
      {
        $set: {
          linkTokenHash: tokenHash,
          linkExpiresAt: expiresAt,
        },
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      },
    );

    const deepLink = `https://t.me/${botUsername}?start=${token}`;

    return res.json({
      success: true,
      message: "Telegram connection link generated",
      deepLink,
      expiresAt,
    });
  } catch (error) {
    next(error);
  }
};

// Return current user's Telegram connection status.
const getTelegramStatus = async (req, res, next) => {
  try {
    const connection = await TelegramConnection.findOne({
      user: req.userId,
    }).select("chatId username firstName linkedAt");

    return res.json({
      success: true,
      connected: Boolean(connection?.chatId),
      connection: connection?.chatId
        ? {
            username: connection.username,
            firstName: connection.firstName,
            linkedAt: connection.linkedAt,
          }
        : null,
    });
  } catch (error) {
    next(error);
  }
};

// Disconnect only the authenticated user's Telegram account.
const disconnectTelegram = async (req, res, next) => {
  try {
    await TelegramConnection.deleteOne({
      user: req.userId,
    });

    return res.json({
      success: true,
      message: "Telegram disconnected successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getMessageContent = (message) => {
  if (message.text) return message.text;
  if (message.caption) return message.caption;

  const mediaTypes = [
    "photo",
    "video",
    "document",
    "voice",
    "audio",
    "sticker",
    "animation",
    "location",
    "contact",
    "video_note",
  ];

  const mediaType = mediaTypes.find((type) => message[type]);

  return mediaType ? `[Telegram ${mediaType} message]` : "";
};

const getSenderName = (message) => {
  const from = message.from;

  if (!from) {
    return message.chat?.title || "Telegram user";
  }

  return (
    [from.first_name, from.last_name].filter(Boolean).join(" ") ||
    "Telegram user"
  );
};

const isStartCommand = (text = "") => {
  return /^\/start(?:@\w+)?(?:\s|$)/i.test(text);
};

// Handle /start and connect Telegram to a NotifyAI account.
const handleStartCommand = async (message) => {
  const text = message.text || "";
  const match = text.match(/^\/start(?:@\w+)?(?:\s+([A-Za-z0-9_-]+))?/i);
  const token = match?.[1];

  if (!token) {
    await sendTelegramMessage(
      message.chat.id,
      "Welcome to NotifyAI! Open the Telegram connection link from your NotifyAI dashboard to connect your account.",
    );
    return;
  }

  const connection = await TelegramConnection.findOneAndUpdate(
    {
      linkTokenHash: hashToken(token),
      linkExpiresAt: { $gt: new Date() },
    },
    {
      $set: {
        chatId: String(message.chat.id),
        telegramUserId: String(message.from.id),
        username: message.from.username || "",
        firstName: message.from.first_name || "",
        chatType: message.chat.type,
        linkedAt: new Date(),
      },
      $unset: {
        linkTokenHash: "",
        linkExpiresAt: "",
      },
    },
    {
      new: true,
    },
  );

  if (!connection) {
    await sendTelegramMessage(
      message.chat.id,
      "This connection link is invalid or expired. Please generate a new link from your NotifyAI dashboard.",
    );
    return;
  }

  await sendTelegramMessage(
    message.chat.id,
    "Your Telegram account is now connected to NotifyAI! You can send or forward messages to this bot, and they will appear in your NotifyAI inbox.",
  );
};

// Analyze, rank and draft without making Telegram wait.
const analyzeInBackground = async (notification) => {
  try {
    const user = await User.findById(notification.user).select("preferences");
    if (!user || user.preferences?.aiEnabled === false) return;

    const result = await triageNotification(
      notification,
      user.preferences || {},
    );
    const final = applyUserPreferences(
      notification,
      result,
      user.preferences || {},
    );
    await Notification.updateOne(
      { _id: notification._id },
      { $set: { ...final, analyzedAt: new Date() } },
    );

    // No drafts for spam or ads (saves credits).
    if (final.isSpam || final.category === "Promotion") return;

    const aiDraft = await draftReply({
      senderName: notification.senderName,
      message: notification.message,
      platform: notification.platform,
    });
    await Notification.updateOne(
      { _id: notification._id },
      { $set: { aiDraft } },
    );
  } catch (error) {
    console.error("Auto analysis failed:", error.message);
  }
};

const getMedia = (m) => {
  const kind = [
    "animation",
    "photo",
    "video",
    "video_note",
    "voice",
    "audio",
    "sticker",
    "document",
  ].find((k) => m[k]);
  if (!kind) return undefined;

  let file = kind === "photo" ? m.photo.at(-1) : m[kind];
  let mimeType = file.mime_type;
  if (kind === "photo") mimeType = "image/jpeg";
  if (kind === "video_note") mimeType = "video/mp4";
  if (kind === "sticker") {
    const moving = file.is_animated || file.is_video;
    if (moving && file.thumbnail) file = file.thumbnail;
    mimeType = "image/webp";
  }
  return { kind, fileId: file.file_id, fileName: file.file_name, mimeType };
};

const saveMessage = async (userId, update, message, businessConnectionId) => {
  const content = getMessageContent(message);
  if (!content) return;

  try {
    const notification = await Notification.create({
      user: userId,
      platform: "Telegram",
      chatId: String(message.chat.id),
      businessConnectionId,
      telegramMessageId: message.message_id,
      media: getMedia(message),
      senderName: getSenderName(message),
      senderUsername: message.from.username ? `@${message.from.username}` : "",
      message: content.slice(0, 5000),
      externalNotificationId: String(update.update_id),
      receivedAt: message.date ? new Date(message.date * 1000) : new Date(),
    });

    emitNewNotification(userId, notification.toObject());
    console.log("Telegram notification emitted through Socket.IO");

    void analyzeInBackground(notification);
  } catch (error) {
    // Telegram may resend an update. Ignore duplicate events.
    if (error.code !== 11000) throw error;
  }
};
// A message someone sent to your own Telegram account.
const handleBusinessMessage = async (update) => {
  const message = update.business_message;
  const info = await telegramRequest("getBusinessConnection", {
    business_connection_id: message.business_connection_id,
  });
  const owner = await TelegramConnection.findOne({
    telegramUserId: String(info.user.id),
  });

  // Skip unknown accounts, your own messages and bots.
  if (!owner || !message.from) return;
  if (message.from.id === info.user.id || message.from.is_bot) return;

  await saveMessage(
    owner.user,
    update,
    message,
    message.business_connection_id,
  );
};

// Public endpoint called by Telegram.
const handleTelegramWebhook = async (req, res) => {
  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET || "";
  const receivedSecret = req.headers["x-telegram-bot-api-secret-token"] || "";

  const expectedBuffer = Buffer.from(expectedSecret);
  const receivedBuffer = Buffer.from(receivedSecret);

  const validSecret =
    expectedSecret.length > 0 &&
    expectedBuffer.length === receivedBuffer.length &&
    crypto.timingSafeEqual(expectedBuffer, receivedBuffer);

  if (!validSecret) {
    return res.status(401).json({
      message: "Invalid Telegram webhook secret",
    });
  }

  try {
    const update = req.body;

    console.log("Telegram update:", Object.keys(update || {}));

    if (!Number.isInteger(update?.update_id)) {
      return res.status(400).json({
        message: "Invalid Telegram update",
      });
    }

    const edited = update.edited_business_message;
    if (edited) {
      const content = getMessageContent(edited);
      if (content) {
        await Notification.updateOne(
          {
            businessConnectionId: edited.business_connection_id,
            chatId: String(edited.chat.id),
            telegramMessageId: edited.message_id,
          },
          {
            $set: {
              message: `${content.slice(0, 4900)} (edited)`,
              aiDraft: "",
            },
          },
        );
      }
      return res.sendStatus(200);
    }

    const deleted = update.deleted_business_messages;
    if (deleted) {
      await Notification.updateMany(
        {
          businessConnectionId: deleted.business_connection_id,
          chatId: String(deleted.chat.id),
          telegramMessageId: { $in: deleted.message_ids },
        },
        {
          $set: { message: "[Message deleted]", aiDraft: "", summary: "" },
          $unset: { media: 1 },
        },
      );
      return res.sendStatus(200);
    }

    if (update.business_message) {
      await handleBusinessMessage(update);
      return res.sendStatus(200);
    }

    const message = update.message || update.edited_message;

    if (!message || !message.chat || !message.from) {
      return res.sendStatus(200);
    }

    // Account linking must happen in a private Telegram chat.
    if (message.chat.type === "private" && isStartCommand(message.text)) {
      await handleStartCommand(message);
      return res.sendStatus(200);
    }

    // Ignore messages sent by bots.
    if (message.from.is_bot) {
      return res.sendStatus(200);
    }

    // Only collect messages from a linked Telegram chat.
    const connection = await TelegramConnection.findOne({
      chatId: String(message.chat.id),
    });

    if (!connection) {
      return res.sendStatus(200);
    }

    await saveMessage(connection.user, update, message);

    return res.sendStatus(200);
  } catch (error) {
    console.error("Telegram webhook processing failed:", error);

    // A non-2xx response lets Telegram retry delivery.
    return res.status(500).json({
      message: "Could not process Telegram update",
    });
  }
};

const getTelegramMedia = async (req, res) => {
  try {
    const { id } = req.params;
    const n =
      mongoose.isValidObjectId(id) &&
      (await Notification.findOne({ _id: id, user: req.userId }));
    if (!n?.media?.fileId) return res.sendStatus(404);

    const file = await telegramRequest("getFile", { file_id: n.media.fileId });
    const response = await fetch(
      `https://api.telegram.org/file/bot${process.env.TELEGRAM_BOT_TOKEN}/${file.file_path}`,
    );
    if (!response.ok) return res.sendStatus(502);

    // never serve a sender's HTML or SVG as a page
    const type = n.media.mimeType || "";
    const safe = /^(image\/(jpeg|png|webp|gif)|video\/|audio\/)/.test(type);
    res.set("Content-Type", safe ? type : "application/octet-stream");
    res.set("X-Content-Type-Options", "nosniff");
    res.send(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error("Media failed:", error.message);
    res.sendStatus(502);
  }
};

export {
  createTelegramLink,
  getTelegramStatus,
  disconnectTelegram,
  handleTelegramWebhook,
  getMedia,
  getTelegramMedia,
};
