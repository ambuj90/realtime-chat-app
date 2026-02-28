// ============================================================
// server.js — Application Entry Point (Phase 7)
// ============================================================

// Step 1: Load environment variables
const config = require("./src/config/env");

// Step 2: Import dependencies
const express = require("express");
const http = require("http");
const cors = require("cors");
const path = require("path");
const connectDB = require("./src/config/db");
const ApiError = require("./src/utils/ApiError");

// Phase 4: Socket.IO
const { initializeSocket } = require("./src/config/socket");
const { registerSocketEvents } = require("./src/socket/index");

// Phase 7: Rate limiting
const { apiLimiter, authLimiter } = require("./src/middleware/rateLimiter");

// Step 3: Create Express app
const app = express();

// Step 4: Middleware
app.use(cors({ origin: config.clientUrl, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Phase 7: Serve uploaded files as static
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Phase 7: Rate limiting
app.use("/api", apiLimiter);
app.use("/api/auth", authLimiter);

// Step 5: Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running!",
    environment: config.nodeEnv,
    timestamp: new Date().toISOString(),
  });
});

// Step 6: API Routes
const authRoutes = require("./src/routes/authRoutes");
const roomRoutes = require("./src/routes/roomRoutes");
const messageRoutes = require("./src/routes/messageRoutes");
const userRoutes = require("./src/routes/userRoutes");
const uploadRoutes = require("./src/routes/uploadRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/users", userRoutes);
app.use("/api/upload", uploadRoutes);

// Step 7: 404 handler
app.use((req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.originalUrl}`));
});

// Step 8: Global error handler
const errorHandler = require("./src/middleware/errorHandler");
app.use(errorHandler);

// Step 9: Create HTTP server
const server = http.createServer(app);

// Step 10: Initialize Socket.IO
const io = initializeSocket(server);

// Step 11: Register socket events
registerSocketEvents(io);

// Step 12: Start server
const startServer = async () => {
  try {
    await connectDB();
    server.listen(config.port, () => {
      console.log(`✅ Server running on http://localhost:${config.port}`);
      console.log(`📍 Environment: ${config.nodeEnv}`);
      console.log(`🔌 Socket.IO ready`);
      console.log(`📎 File uploads enabled`);
      console.log(`🛡️  Rate limiting active`);
      console.log(`\n🎯 Phase 7 — Production Ready!\n`);
    });
  } catch (error) {
    console.error(`❌ Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("\n🛑 Shutting down...");
  server.close(() => { console.log("✅ Server closed."); process.exit(0); });
});