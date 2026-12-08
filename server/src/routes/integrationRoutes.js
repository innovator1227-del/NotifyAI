import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  listIntegrations,
  syncDemoProvider,
} from "../controllers/integrationController.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: Integrations
 *     description: Manage notification provider integrations
 */

router.use(authMiddleware);

/**
 * @swagger
 * components:
 *   schemas:
 *     Integration:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         user:
 *           type: string
 *         provider:
 *           type: string
 *           enum: [Facebook, Instagram, X, LinkedIn, YouTube, Telegram, Demo]
 *         status:
 *           type: string
 *           enum: [connected, disconnected, error]
 *         isDemo:
 *           type: boolean
 *         lastSyncAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         error:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/integrations:
 *   get:
 *     summary: Get connected integrations
 *     tags: [Integrations]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Integrations and supported demo providers retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 integrations:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Integration'
 *                 providers:
 *                   type: array
 *                   items:
 *                     type: string
 *                     enum: [X, LinkedIn, YouTube, TikTok, WhatsApp]
 *       401:
 *         description: Unauthorized
 */
router.get("/", listIntegrations);

/**
 * @swagger
 * /api/integrations/sync-demo:
 *   post:
 *     summary: Import demo notifications from a provider
 *     tags: [Integrations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - provider
 *             properties:
 *               provider:
 *                 type: string
 *                 enum: [X, LinkedIn, YouTube, TikTok, WhatsApp]
 *                 example: LinkedIn
 *     responses:
 *       200:
 *         description: Demo notifications imported
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 imported:
 *                   type: integer
 *                   example: 1
 *                 integration:
 *                   $ref: '#/components/schemas/Integration'
 *                 analysisError:
 *                   type: string
 *       400:
 *         description: Unsupported demo provider
 *       401:
 *         description: Unauthorized
 */
router.post("/sync-demo", syncDemoProvider);

export default router;
