// ============================================================
// socket/index.js — Main Socket Handler (Event Registry)
// ============================================================

const chatHandler = require("./chatHandler");
const roomHandler = require("./roomHandler");
const typingHandler = require("./typingHandler");
const User = require("../models/User");

// Log handler loading status
console.log("📦 chatHandler loaded:", typeof chatHandler);
console.log("📦 roomHandler loaded:", typeof roomHandler);
console.log("📦 typingHandler loaded:", typeof typingHandler);

// Online users tracker: userId → socketId
const onlineUsers = new Map();

const registerSocketEvents = (io) => {
  io.on("connection", async (socket) => {
    const userId = socket.user._id.toString();
    const username = socket.user.username;

    console.log(`🟢 ${username} connected (socket: ${socket.id})`);

    // Track online user
    onlineUsers.set(userId, socket.id);

    // Update status in database
    await User.findByIdAndUpdate(userId, { status: "online" });

    // Broadcast online users to everyone
    io.emit("users-online", getOnlineUsersList());

    // Register event handlers
    chatHandler(io, socket);
    roomHandler(io, socket);
    typingHandler(io, socket);

    // User disconnected
    socket.on("disconnect", async () => {
      console.log(`🔴 ${username} disconnected (socket: ${socket.id})`);
      onlineUsers.delete(userId);
      await User.findByIdAndUpdate(userId, { status: "offline" });
      io.emit("users-online", getOnlineUsersList());
    });
  });
};

// Convert Map to array for sending over network
const getOnlineUsersList = () => {
  const users = [];
  onlineUsers.forEach((socketId, userId) => {
    users.push({ userId, socketId });
  });
  return users;
};

module.exports = { registerSocketEvents };