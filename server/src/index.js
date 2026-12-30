import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import ruleRoutes from "./routes/ruleRoutes.js";
import integrationRoutes from "./routes/integrationRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import telegramRoutes from "./routes/telegramRoute.js";
import metaRoutes from "./routes/metaRoutes.js";
import swaggerSpec from "./config/swagger.js";
import swaggerUi from "swagger-ui-express";
import publicRoutes from "./routes/publicRoute.js";
import { initializeSocket } from "./socket/socket.js";
import { createServer } from "http";

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(
  express.json({
    limit: "1mb",
    verify: (req, res, buffer) => {
      req.rawBody = Buffer.from(buffer);
    },
  }),
);

app.get("/api/notify", (_req, res) =>
  res.json({ success: true, message: "NotifyAI API is running" }),
);

app.get("/api-docs.json", (_req, res) => {
  res.json(swaggerSpec);
});

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    explorer: true,
  }),
);

//authentication
app.use("/api/auth", authRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/rules", ruleRoutes);
app.use("/api/integrations", integrationRoutes);
app.use("/api/settings", settingsRoutes);

app.use("/api/public", publicRoutes);

//telegram
app.use("/api/telegram", telegramRoutes);

//meta route
app.use("/api/meta", metaRoutes);

app.use((error, _req, res, _next) => {
  console.error(error);
  res
    .status(error.status || 500)
    .json({ message: error.message || "Internal server error" });
});

const port = process.env.PORT || 5000;

try {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error(
      "JWT_SECRET must be set to a secret of at least 32 characters",
    );
  }

  await connectDB();

  const httpServer = createServer(app);

  initializeSocket(httpServer);

  httpServer.listen(port, () => {
    console.log(`NotifyAI API listening on http://localhost:${port}`);
    console.log("Socket.IO server initialized successfully");
  });
} catch (error) {
  console.error("Could not start server:", error.message);
  process.exit(1);
}
