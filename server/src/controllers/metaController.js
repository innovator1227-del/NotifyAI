import crypto from "crypto";
import MetaConnection from "../models/meta.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";
import {
  applyUserPreferences,
  triageNotification,
} from "../services/aiService.js";

const verifyMetaWebhook = (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (
    mode === "subscribe" &&
    token &&
    token === process.env.META_WEBHOOK_VERIFY_TOKEN
  ) {
    return res.status(200).send(challenge);
  }

  return res.sendStatus(403);
};

const verifySignature = (req) => {
  const appSecret = process.env.META_APP_SECRET;
  const signature = req.get("x-hub-signature-256");

  if (!appSecret || !signature || !req.rawBody) {
    return false;
  }

  const expected =
    "sha256=" +
    crypto.createHmac("sha256", appSecret).update(req.rawBody).digest("hex");

  const receivedBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  return (
    receivedBuffer.length === expectedBuffer.length &&
    crypto.timingSafeEqual(receivedBuffer, expectedBuffer)
  );
};

const makeEvent = ({
  platform,
  accountId,
  externalId,
  senderName,
  senderUsername = "",
  message,
  receivedAt,
}) => ({
  platform,
  accountId: String(accountId || ""),
  externalId: String(externalId || ""),
  senderName: String(senderName || platform),
  senderUsername: String(senderUsername || ""),
  message: String(message || "").trim(),
  receivedAt: receivedAt ? new Date(receivedAt) : new Date(),
});

// Facebook Page feed updates and Instagram comments/mentions.
const normalizeMetaChanges = (platform, entry) => {
  const events = [];

  for (const change of entry.changes || []) {
    const value = change.value || {};
    const field = change.field || "";

    if (platform === "Facebook" && field === "feed") {
      const message = value.message || value.story || "";

      if (!message.trim()) continue;

      events.push(
        makeEvent({
          platform,
          accountId: entry.id,
          externalId:
            value.comment_id ||
            value.post_id ||
            value.id ||
            `feed-${entry.time}-${field}`,
          senderName: value.from?.name || "Facebook user",
          senderUsername: value.from?.id || "",
          message,
          receivedAt: entry.time ? entry.time * 1000 : undefined,
        }),
      );
    }

    if (
      platform === "Instagram" &&
      ["comments", "mentions", "live_comments"].includes(field)
    ) {
      const message = value.text || value.comment_text || value.message || "";

      if (!message.trim()) continue;

      events.push(
        makeEvent({
          platform,
          accountId: entry.id,
          externalId:
            value.id ||
            value.comment_id ||
            `${field}-${entry.time}-${value.media?.id || "event"}`,
          senderName:
            value.from?.username || value.username || "Instagram user",
          senderUsername: value.from?.username || value.username || "",
          message,
          receivedAt: entry.time ? entry.time * 1000 : undefined,
        }),
      );
    }
  }

  return events;
};

// WhatsApp Business incoming messages.
const normalizeWhatsApp = (entry) => {
  const events = [];

  for (const change of entry.changes || []) {
    if (change.field !== "messages") continue;

    const value = change.value || {};
    const phoneNumberId = value.metadata?.phone_number_id;

    for (const item of value.messages || []) {
      const contact = (value.contacts || []).find(
        (person) => person.wa_id === item.from,
      );

      let message = "";

      if (item.type === "text") {
        message = item.text?.body || "";
      } else if (item.type === "image") {
        message = item.image?.caption || "Sent an image";
      } else if (item.type === "video") {
        message = item.video?.caption || "Sent a video";
      } else if (item.type === "document") {
        message = item.document?.filename || "Sent a document";
      } else if (item.type === "audio") {
        message = "Sent an audio message";
      } else if (item.type === "location") {
        message = "Shared a location";
      } else {
        message = `Sent a ${item.type || "message"}`;
      }

      if (!item.id || !message.trim() || !phoneNumberId) continue;

      events.push(
        makeEvent({
          platform: "WhatsApp",
          accountId: phoneNumberId,
          externalId: item.id,
          senderName: contact?.profile?.name || item.from || "WhatsApp user",
          senderUsername: item.from || "",
          message,
          receivedAt: item.timestamp
            ? Number(item.timestamp) * 1000
            : undefined,
        }),
      );
    }
  }

  return events;
};

const saveMetaNotification = async (event) => {
  if (!event.accountId || !event.externalId || !event.message) return;

  const connection = await MetaConnection.findOne({
    platform: event.platform,
    accountId: event.accountId,
    status: "connected",
  });

  if (!connection) {
    console.warn("No connected Meta account found:", {
      platform: event.platform,
      accountId: event.accountId,
    });
    return;
  }

  console.log("Matched Meta connection:", connection.accountId);

  // This account has not been connected to a NotifyAI user.
  if (!connection) return;

  try {
    const notification = await Notification.create({
      user: connection.user,
      platform: event.platform,
      senderName: event.senderName,
      senderUsername: event.senderUsername,
      message: event.message,
      externalNotificationId: event.externalId,
      category: "Other",
      priority: "medium",
      importanceScore: 50,
      aiSource: "",
      readStatus: false,
      archivedStatus: false,
      isImportant: false,
      receivedAt: event.receivedAt,
    });

    const user = await User.findById(connection.user).select("preferences");

    if (user?.preferences?.autoAnalyze) {
      try {
        const result = await triageNotification(notification, {
          forceRules: !user.preferences.aiEnabled,
          preferences: user.preferences,
        });

        Object.assign(
          notification,
          applyUserPreferences(notification, result, user.preferences),
          { analyzedAt: new Date() },
        );

        await notification.save();
      } catch (error) {
        console.error(
          `Automatic ${event.platform} analysis failed:`,
          error.message,
        );
      }
    }
  } catch (error) {
    // Meta may retry webhook deliveries. Ignore already-imported events.
    if (error.code === 11000) return;
    throw error;
  }
};

const handleMetaWebhook = async (req, res) => {
  console.log("========== META WEBHOOK RECEIVED ==========");
  console.log("Object:", req.body?.object);
  console.log("Entries:", JSON.stringify(req.body?.entry || [], null, 2));
  if (!verifySignature(req)) {
    return res.status(401).json({
      message: "Invalid Meta webhook signature.",
    });
  }

  try {
    const body = req.body || {};
    const events = [];

    if (body.object === "page") {
      for (const entry of body.entry || []) {
        events.push(...normalizeMetaChanges("Facebook", entry));
      }
    }

    if (body.object === "instagram") {
      for (const entry of body.entry || []) {
        events.push(...normalizeMetaChanges("Instagram", entry));
      }
    }

    if (body.object === "whatsapp_business_account") {
      for (const entry of body.entry || []) {
        events.push(...normalizeWhatsApp(entry));
      }
    }

    for (const event of events) {
      await saveMetaNotification(event);
    }

    console.log("Normalized Meta events:", events.length);

    for (const event of events) {
      console.log("Saving Meta notification:", {
        platform: event.platform,
        accountId: event.accountId,
        externalId: event.externalId,
        message: event.message,
      });

      await saveMetaNotification(event);
    }

    return res.sendStatus(200);
  } catch (error) {
    console.error("Meta webhook processing failed:", error);
    return res.sendStatus(500);
  }
};

export { verifyMetaWebhook, handleMetaWebhook };
