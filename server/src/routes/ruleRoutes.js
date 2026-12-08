import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  applyRule,
  createRule,
  deleteRule,
  listRules,
  previewRule,
  updateRule,
} from "../controllers/ruleController.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Rules
 *   description: Notification automation rules
 */

router.use(authMiddleware);

/**
 * @swagger
 * /api/rules:
 *   get:
 *     summary: Get all notification rules
 *     tags: [Rules]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Rules retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router.get("/", listRules);

/**
 * @swagger
 * /api/rules:
 *   post:
 *     summary: Create a notification rule
 *     tags: [Rules]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Rule configuration and matching conditions
 *             example:
 *               name: Important security alerts
 *               conditions:
 *                 priority: critical
 *               actions:
 *                 markImportant: true
 *     responses:
 *       201:
 *         description: Rule created successfully
 *       400:
 *         description: Invalid rule data
 *       401:
 *         description: Unauthorized
 */
router.post("/", createRule);

/**
 * @swagger
 * /api/rules/preview:
 *   post:
 *     summary: Preview a notification rule
 *     description: Tests a rule configuration without permanently applying it.
 *     tags: [Rules]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Rule configuration to preview
 *     responses:
 *       200:
 *         description: Rule preview generated successfully
 *       400:
 *         description: Invalid rule configuration
 *       401:
 *         description: Unauthorized
 */
router.post("/preview", previewRule);

/**
 * @swagger
 * /api/rules/{id}/apply:
 *   post:
 *     summary: Apply a notification rule
 *     tags: [Rules]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Rule ID
 *     responses:
 *       200:
 *         description: Rule applied successfully
 *       404:
 *         description: Rule not found
 *       401:
 *         description: Unauthorized
 */
router.post("/:id/apply", applyRule);

/**
 * @swagger
 * /api/rules/{id}:
 *   patch:
 *     summary: Update a notification rule
 *     tags: [Rules]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Rule ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Rule fields to update
 *     responses:
 *       200:
 *         description: Rule updated successfully
 *       404:
 *         description: Rule not found
 *       401:
 *         description: Unauthorized
 */
router.patch("/:id", updateRule);

/**
 * @swagger
 * /api/rules/{id}:
 *   delete:
 *     summary: Delete a notification rule
 *     tags: [Rules]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Rule ID
 *     responses:
 *       200:
 *         description: Rule deleted successfully
 *       404:
 *         description: Rule not found
 *       401:
 *         description: Unauthorized
 */
router.delete("/:id", deleteRule);

export default router;
