import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import {
  createContactMessage,
  getPublicStats,
} from "../controllers/publicController.js";

const router = Router();

const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many messages. Please try again later." },
});

/**
 * @swagger
 * tags:
 *   name: Public
 *   description: Public landing page data
 */

/**
 * @swagger
 * /api/public/stats:
 *   get:
 *     summary: Public platform statistics for the landing page
 *     tags: [Public]
 *     security: []
 *     responses:
 *       200:
 *         description: Statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 users: { type: integer }
 *                 notifications: { type: integer }
 *                 connectedAccounts: { type: integer }
 *                 platforms: { type: integer }
 */
router.get("/stats", getPublicStats);

/**
 * @swagger
 * /api/public/contact:
 *   post:
 *     summary: Send a message from the landing page contact form
 *     tags: [Public]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, message]
 *             properties:
 *               name: { type: string, example: Abebe Bekele }
 *               email: { type: string, format: email }
 *               message: { type: string, example: I would like to know more. }
 *     responses:
 *       201:
 *         description: Message saved
 *       400:
 *         description: Invalid data
 *       429:
 *         description: Too many messages
 */
router.post("/contact", contactLimiter, createContactMessage);

export default router;
