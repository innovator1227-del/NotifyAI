import mongoose from "mongoose";
import User from "../models/User.js";
import ContactMessage from "../models/contactModel.js";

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

    // Honeypot: real users never fill this hidden field, bots usually do
    if (website) return res.status(201).json({ message: "Thanks!" });

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof message !== "string"
    ) {
      return res
        .status(400)
        .json({ message: "Name, email and message are required" });
    }
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanMessage = message.trim();

    if (cleanName.length < 2 || cleanName.length > 80) {
      return res
        .status(400)
        .json({ message: "Name must be between 2 and 80 characters" });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ message: "Enter a valid email address" });
    }
    if (cleanMessage.length < 10 || cleanMessage.length > 2000) {
      return res
        .status(400)
        .json({ message: "Message must be between 10 and 2000 characters" });
    }

    await ContactMessage.create({
      name: cleanName,
      email: cleanEmail,
      message: cleanMessage,
    });
    res.status(201).json({ message: "Thanks! We'll get back to you soon." });
  } catch (error) {
    console.error("Could not save contact message:", error);
    res.status(500).json({ message: "Could not send your message" });
  }
};

export { getPublicStats, createContactMessage };
