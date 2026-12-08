import { Router } from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
  verifyMetaWebhook,
  handleMetaWebhook,
} from "../controllers/metaController.js";

import {
  startFacebookOAuth,
  completeFacebookOAuth,
  listMetaConnections,
  disconnectMetaConnection,
} from "../controllers/metaOAuthController.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: Meta
 *     description: Facebook, Instagram, and Meta webhook integrations
 */

/**
 * @swagger
 * /api/meta/webhook:
 *   get:
 *     summary: Verify Meta webhook
 *     tags: [Meta]
 *     security: []
 *     parameters:
 *       - in: query
 *         name: hub.mode
 *         schema:
 *           type: string
 *       - in: query
 *         name: hub.verify_token
 *         schema:
 *           type: string
 *       - in: query
 *         name: hub.challenge
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Webhook verification successful
 *       403:
 *         description: Verification failed
 *
 *   post:
 *     summary: Receive Meta webhook events
 *     tags: [Meta]
 *     security: []
 *     responses:
 *       200:
 *         description: Webhook event received
 *       401:
 *         description: Invalid webhook signature
 */

// Public Meta webhook endpoints
router.get("/webhook", verifyMetaWebhook);
router.post("/webhook", handleMetaWebhook);

/**
 * @swagger
 * /api/meta/oauth/facebook:
 *   get:
 *     summary: Start Facebook Login OAuth
 *     description: Starts the Facebook authorization flow for the authenticated user.
 *     tags: [Meta]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Facebook authorization URL generated
 *       401:
 *         description: Unauthorized
 */

// Facebook Login OAuth
router.get("/oauth/facebook", authMiddleware, startFacebookOAuth);

/**
 * @swagger
 * /api/meta/oauth/facebook/callback:
 *   get:
 *     summary: Complete Facebook Login OAuth
 *     description: Handles the callback after Facebook authorization.
 *     tags: [Meta]
 *     security: []
 *     parameters:
 *       - in: query
 *         name: code
 *         schema:
 *           type: string
 *         description: Authorization code returned by Facebook
 *       - in: query
 *         name: state
 *         schema:
 *           type: string
 *         description: OAuth state value
 *       - in: query
 *         name: error
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: OAuth callback processed
 *       400:
 *         description: Invalid or missing OAuth parameters
 */

// Public callback; OAuth state must be validated by the controller
router.get("/oauth/facebook/callback", completeFacebookOAuth);

/**
 * @swagger
 * /api/meta/connections:
 *   get:
 *     summary: List connected Meta accounts
 *     tags: [Meta]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Meta connections retrieved successfully
 *       401:
 *         description: Unauthorized
 */

// Authenticated connection management
router.get("/connections", authMiddleware, listMetaConnections);

/**
 * @swagger
 * /api/meta/connections/{platform}/{accountId}:
 *   delete:
 *     summary: Disconnect a Meta account
 *     tags: [Meta]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: platform
 *         required: true
 *         schema:
 *           type: string
 *           enum: [Facebook, Instagram, WhatsApp]
 *       - in: path
 *         name: accountId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Meta account disconnected
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Connection not found
 */

router.delete(
  "/connections/:platform/:accountId",
  authMiddleware,
  disconnectMetaConnection,
);

export default router;
