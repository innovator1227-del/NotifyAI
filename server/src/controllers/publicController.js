import mongoose from "mongoose";
import User from "../models/User.js";
import ContactMessage from "../models/contactModel.js";
import { sendContactEmail } from "../services/emailService.js";

const CACHE_MS = 5 * 60 * 1000;
let cache = { at: 0, data: null };

// Counts a collection by name without needing its model.
// Missing collections return 0 instead of crashing.
const countCollection = async (name) => {
  try {
    return await mongoose.connection.db
      .collection(name)
      .estimatedDocumentCount();
  } catch {
    return 0;
  }
};

const getPublicStats = async (_req, res) => {
  try {
    if (cache.data && Date.now() - cache.at < CACHE_MS) {
      return res.json(cache.data);
    }
    const [users, notifications, connectedAccounts] = await Promise.all([
      User.estimatedDocumentCount(),
      countCollection("notifications"), // change to your real collection name
      countCollection("connectedaccounts"), // change to your real collection name
    ]);
    const data = { users, notifications, connectedAccounts, platforms: 4 };
    cache = { at: Date.now(), data };
    res.json(data);
  } catch (error) {
    console.error("Could not load public stats:", error);
    res.status(500).json({ message: "Could not load stats" });
  }
};

const createContactMessage = async (req, res) => {
  try {
    const { name, email, message, website } = req.body || {};

    // Honeypot spam protection
    if (typeof website === "string" && website.trim()) {
      return res.status(201).json({ message: "Thanks!" });
    }

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof message !== "string"
    ) {
      return res.status(400).json({
        message: "Name, email and message are required",
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanMessage = message.trim();

    if (cleanName.length < 2 || cleanName.length > 80) {
      return res.status(400).json({
        message: "Name must be between 2 and 80 characters",
      });
    }

    if (
      cleanEmail.length > 120 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
    ) {
      return res.status(400).json({
        message: "Enter a valid email address",
      });
    }

    if (cleanMessage.length < 10 || cleanMessage.length > 2000) {
      return res.status(400).json({
        message: "Message must be between 10 and 2000 characters",
      });
    }

    // 1. Save the message in MongoDB first
    const contact = await ContactMessage.create({
      name: cleanName,
      email: cleanEmail,
      message: cleanMessage,
    });

    // 2. Send an email notification
    try {
      await sendContactEmail({
        name: cleanName,
        email: cleanEmail,
        message: cleanMessage,
      });

      console.log("Contact email sent successfully:", contact._id);
    } catch (emailError) {
      // Keep the saved message even if email delivery fails
      console.error("Contact email delivery failed:", emailError);
    }

    // 3. Respond to the visitor
    return res.status(201).json({
      message: "Thanks! Your message has been received.",
    });
  } catch (error) {
    console.error("Could not save contact message:", error);

    return res.status(500).json({
      message: "Could not send your message",
    });
  }
};

export { getPublicStats, createContactMessage };
