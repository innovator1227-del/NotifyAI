import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  analyzeNotification,
  bulkUpdateNotifications,
  listNotifications,
  createNotification,
  updateNotification,
  deleteNotification,
  notificationStats,
} from "../controllers/notificationController.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Notifications
 *   description: Notification management, analysis and statistics
 */

router.use(authMiddleware);

/**
 * @swagger
 * /api/notifications/stats:
 *   get:
 *     summary: Get notification statistics
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Notification statistics retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router.get("/stats", notificationStats);

/**
 * @swagger
 * /api/notifications/bulk:
 *   patch:
 *     summary: Bulk update notifications
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               ids:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: ["notificationId1", "notificationId2"]
 *               updates:
 *                 type: object
 *                 description: Fields to update on selected notifications
 *     responses:
 *       200:
 *         description: Notifications updated successfully
 *       400:
 *         description: Invalid bulk update data
 *       401:
 *         description: Unauthorized
 */
router.patch("/bulk", bulkUpdateNotifications);

/**
 * @swagger
 * /api/notifications:
 *   get:
 *     summary: Get user notifications
 *     description: Retrieves notifications with optional filtering and pagination.
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [all, unread, read, important, archived]
 *         description: Filter notifications by status
 *       - in: query
 *         name: platform
 *         schema:
 *           type: string
 *         description: Filter by social media platform
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by notification category
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [critical, high, medium, low]
 *         description: Filter by priority
 *       - in: query
 *         name: from
 *         schema:
 *           type: string
 *         description: Filter by sender
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Search notification content
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           maximum: 100
 *         description: Maximum number of results
 *     responses:
 *       200:
 *         description: Notifications retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router.get("/", listNotifications);

/**
 * @swagger
 * /api/notifications:
 *   post:
 *     summary: Create a notification
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               platform:
 *                 type: string
 *                 example: Facebook
 *               senderName:
 *                 type: string
 *                 example: John Doe
 *               message:
 *                 type: string
 *                 example: Hello, please check my message.
 *               category:
 *                 type: string
 *                 example: Personal
 *               priority:
 *                 type: string
 *                 enum: [critical, high, medium, low]
 *                 example: medium
 *     responses:
 *       201:
 *         description: Notification created successfully
 *       400:
 *         description: Invalid notification data
 *       401:
 *         description: Unauthorized
 */
router.post("/", createNotification);

/**
 * @swagger
 * /api/notifications/{id}/analyze:
 *   post:
 *     summary: Analyze a notification
 *     description: Runs AI or rule-based analysis on a notification.
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Notification ID
 *     responses:
 *       200:
 *         description: Notification analyzed successfully
 *       404:
 *         description: Notification not found
 *       401:
 *         description: Unauthorized
 */
router.post("/:id/analyze", analyzeNotification);

/**
 * @swagger
 * /api/notifications/{id}:
 *   patch:
 *     summary: Update a notification
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Notification fields to update
 *     responses:
 *       200:
 *         description: Notification updated successfully
 *       404:
 *         description: Notification not found
 *       401:
 *         description: Unauthorized
 */
router.patch("/:id", updateNotification);

/**
 * @swagger
 * /api/notifications/{id}:
 *   delete:
 *     summary: Delete a notification
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Notification deleted successfully
 *       404:
 *         description: Notification not found
 *       401:
 *         description: Unauthorized
 */
router.delete("/:id", deleteNotification);

export default router;
