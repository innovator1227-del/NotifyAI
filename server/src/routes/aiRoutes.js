import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  classify,
  createDigest,
  generateReplyDraft,
  listDigests,
  search,
  sendReply,
  status,
  triageInbox,
} from "../controllers/aiController.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: AI
 *   description: AI-powered notification analysis and management
 */

router.use(authMiddleware);

/**
 * @swagger
 * /api/ai/status:
 *   get:
 *     summary: Get AI service status
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: AI service status retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router.get("/status", status);

/**
 * @swagger
 * /api/ai/classify:
 *   post:
 *     summary: Classify a notification
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               message:
 *                 type: string
 *                 example: Your account password was changed.
 *               senderName:
 *                 type: string
 *                 example: Security Team
 *     responses:
 *       200:
 *         description: Notification classified successfully
 *       400:
 *         description: Invalid notification data
 *       401:
 *         description: Unauthorized
 */
router.post("/classify", classify);

/**
 * @swagger
 * /api/ai/triage:
 *   post:
 *     summary: Triage notification inbox
 *     description: Analyzes and prioritizes notifications in the user's inbox.
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Inbox triaged successfully
 *       401:
 *         description: Unauthorized
 */
router.post("/triage", triageInbox);

/**
 * @swagger
 * /api/ai/search:
 *   post:
 *     summary: Perform AI-powered notification search
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               query:
 *                 type: string
 *                 example: Show me important security notifications
 *     responses:
 *       200:
 *         description: Search results retrieved successfully
 *       400:
 *         description: Invalid search query
 *       401:
 *         description: Unauthorized
 */
router.post("/search", search);

/**
 * @swagger
 * /api/ai/digests:
 *   get:
 *     summary: Get saved AI notification digests
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Digests retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router.get("/digests", listDigests);

/**
 * @swagger
 * /api/ai/digests:
 *   post:
 *     summary: Create an AI notification digest
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               hours:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 744
 *                 example: 24
 *     responses:
 *       201:
 *         description: Digest created successfully
 *       400:
 *         description: Invalid digest period
 *       401:
 *         description: Unauthorized
 */
router.post("/digests", createDigest);

/**
 * @swagger
 * /api/ai/draft-reply:
 *   post:
 *     summary: Generate an AI reply draft
 *     description: Generates a reply draft for a notification. Does not send the message.
 *     tags: [AI]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - notificationId
 *             properties:
 *               notificationId:
 *                 type: string
 *                 example: 65f123456789abcdef123456
 *     responses:
 *       200:
 *         description: Reply draft generated successfully
 *       400:
 *         description: Missing notification ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Notification not found
 *       502:
 *         description: AI provider error
 *       503:
 *         description: AI is not configured
 */
router.post("/draft-reply", generateReplyDraft);

router.post("/send-reply", authMiddleware, sendReply);

export default router;
