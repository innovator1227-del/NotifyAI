import { Router } from "express";
import {
  verifyMetaWebhook,
  handleMetaWebhook,
} from "../controllers/metaController.js";

const router = Router();

router.get("/webhook", verifyMetaWebhook);
router.post("/webhook", handleMetaWebhook);

export default router;
