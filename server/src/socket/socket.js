import { Server } from "socket.io";
import jwt from "jsonwebtoken";

let io;

export const initializeSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      methods: ["GET", "POST"],
    },
  });

  // Authenticate every socket connection using the existing JWT.
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error("Authentication required"));
      }

      const payload = jwt.verify(token, process.env.JWT_SECRET);

      if (!payload.userId) {
        return next(new Error("Invalid authentication token"));
      }

      socket.userId = String(payload.userId);
      next();
    } catch {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    const room = `user:${socket.userId}`;

    socket.join(room);

    console.log(`Socket connected for user: ${socket.userId}`);

    socket.on("disconnect", () => {
      console.log(`Socket disconnected for user: ${socket.userId}`);
    });
  });

  return io;
};

// Send a new notification only to its owner.
export const emitNewNotification = (userId, notification) => {
  if (!io) {
    console.warn("Socket.IO is not initialized");
    return;
  }

  io.to(`user:${String(userId)}`).emit("notification:new", notification);
};

export const emitNotificationDeleted = (userId, notificationId) => {
  if (!io) return;

  io.to(`user:${String(userId)}`).emit("notification:deleted", {
    notificationId: String(notificationId),
  });
};

export const emitNotificationUpdated = (userId, notification) => {
  if (!io) return;

  io.to(`user:${String(userId)}`).emit("notification:updated", notification);
};
