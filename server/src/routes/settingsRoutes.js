import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  exportUserData,
  getSettings,
  updateSettings,
} from "../controllers/settingsController.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   - name: Settings
 *     description: User preferences and account data
 */

router.use(authMiddleware);

/**
 * @swagger
 * components:
 *   schemas:
 *     UserPreferences:
 *       type: object
 *       properties:
 *         importantCategories:
 *           type: array
 *           items:
 *             type: string
 *             enum: [Work, Personal, Security, Promotion, Other]
 *         importantContacts:
 *           type: array
 *           maxItems: 100
 *           items:
 *             type: string
 *             maxLength: 100
 *         priorityThreshold:
 *           type: integer
 *           minimum: 0
 *           maximum: 100
 *         aiEnabled:
 *           type: boolean
 *         autoAnalyze:
 *           type: boolean
 *         quietHoursEnabled:
 *           type: boolean
 *         quietStart:
 *           type: string
 *           pattern: '^([01]\d|2[0-3]):[0-5]\d$'
 *           example: '22:00'
 *         quietEnd:
 *           type: string
 *           pattern: '^([01]\d|2[0-3]):[0-5]\d$'
 *           example: '07:00'
 *         digestFrequency:
 *           type: string
 *           enum: [never, daily, weekly]
 *
 *     SettingsResponse:
 *       type: object
 *       properties:
 *         preferences:
 *           $ref: '#/components/schemas/UserPreferences'
 *
 *     UserDataExport:
 *       type: object
 *       properties:
 *         exportedAt:
 *           type: string
 *           format: date-time
 *         profile:
 *           type: object
 *           properties:
 *             id:
 *               type: string
 *             name:
 *               type: string
 *             email:
 *               type: string
 *               format: email
 *         preferences:
 *           $ref: '#/components/schemas/UserPreferences'
 *         notifications:
 *           type: array
 *           items:
 *             type: object
 *         rules:
 *           type: array
 *           items:
 *             type: object
 *         integrations:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Integration'
 *         digests:
 *           type: array
 *           items:
 *             type: object
 */

/**
 * @swagger
 * /api/settings:
 *   get:
 *     summary: Get user settings
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User preferences retrieved
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SettingsResponse'
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 *
 *   patch:
 *     summary: Update user settings
 *     description: Updates only the supplied preference fields.
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserPreferences'
 *     responses:
 *       200:
 *         description: Updated preferences
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SettingsResponse'
 *       400:
 *         description: Invalid preference field or value
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 */
router.get("/", getSettings);
router.patch("/", updateSettings);

/**
 * @swagger
 * /api/settings/export:
 *   get:
 *     summary: Export user data
 *     description: Exports the user's profile, preferences, notifications, rules, integrations, and digests.
 *     tags: [Settings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User data exported successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UserDataExport'
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 */
router.get("/export", exportUserData);

export default router;
