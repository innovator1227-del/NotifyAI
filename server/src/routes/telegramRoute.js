import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";

import {
  createTelegramLink,
  getTelegramStatus,
  disconnectTelegram,
  handleTelegramWebhook,
  getTelegramMedia,
} from "../controllers/telegramController.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: Telegram
 *     description: Telegram bot integration
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     TelegramConnectionLink:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Telegram connection link generated
 *         deepLink:
 *           type: string
 *           example: https://t.me/your_bot?start=temporary_token
 *         expiresAt:
 *           type: string
 *           format: date-time
 *
 *     TelegramStatus:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         connected:
 *           type: boolean
 *         connection:
 *           nullable: true
 *           type: object
 *           properties:
 *             username:
 *               type: string
 *             firstName:
 *               type: string
 *             linkedAt:
 *               type: string
 *               format: date-time
 *
 *     TelegramDisconnect:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *           example: Telegram disconnected successfully
 */

/**
 * @swagger
 * /api/telegram/webhook:
 *   post:
 *     summary: Receive Telegram webhook updates
 *     tags: [Telegram]
 *     security: []
 *     parameters:
 *       - in: header
 *         name: x-telegram-bot-api-secret-token
 *         required: true
 *         schema:
 *           type: string
 *         description: Telegram webhook secret token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               update_id:
 *                 type: integer
 *               message:
 *                 type: object
 *                 description: Telegram message update
 *               edited_message:
 *                 type: object
 *                 description: Edited Telegram message update
 *             required:
 *               - update_id
 *     responses:
 *       200:
 *         description: Telegram update processed or safely ignored
 *       400:
 *         description: Invalid Telegram update
 *       401:
 *         description: Invalid webhook secret
 *       500:
 *         description: Webhook processing failed
 */
router.post("/webhook", handleTelegramWebhook);

/**
 * @swagger
 * /api/telegram/connect:
 *   post:
 *     summary: Generate Telegram connection link
 *     tags: [Telegram]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Telegram connection link generated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TelegramConnectionLink'
 *       500:
 *         description: Telegram bot username is not configured
 */
router.post("/connect", authMiddleware, createTelegramLink);

/**
 * @swagger
 * /api/telegram/status:
 *   get:
 *     summary: Get Telegram connection status
 *     tags: [Telegram]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Telegram connection status retrieved
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TelegramStatus'
 */
router.get("/status", authMiddleware, getTelegramStatus);

/**
 * @swagger
 * /api/telegram/disconnect:
 *   delete:
 *     summary: Disconnect Telegram account
 *     tags: [Telegram]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Telegram disconnected successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TelegramDisconnect'
 */
router.delete("/disconnect", authMiddleware, disconnectTelegram);

router.get("/media/:id", authMiddleware, getTelegramMedia);
export default router;
