
import "dotenv/config";

import express from "express";
import cors from "cors";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import foodRoutes from "./routes/foodRoutes.js";

import voiceRoutes from "./routes/voiceRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";

import {
  startExpiryNotificationScheduler,
} from "./services/expiryNotification.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "FoodGuard API is running",
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/foods", foodRoutes);
app.use("/api/voice", voiceRoutes);
app.use("/api/ai", aiRoutes);

// Start server after database connects
const startServer = async () => {
  try {
    await connectDB();

    // Start daily expiry email notifications
    startExpiryNotificationScheduler();

    app.listen(PORT, () => {
      console.log(`FoodGuard API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
