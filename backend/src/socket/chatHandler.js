// ============================================================
// socket/chatHandler.js — Real-Time Message Events
// ============================================================

const Message = require("../models/Message");
const Room = require("../models/Room");

const chatHandler = (io, socket) => {

  // ─── SEND MESSAGE ───
  socket.on("send-message", async (data) => {
    try {
      const { text, roomId, file } = data;
      const userId = socket.user._id;

      console.log(`💬 ${socket.user.username} sent message in room ${roomId}`);

      // Create message in database
      const message = await Message.create({
        text: text || "",
        sender: userId,
        room: roomId,
        file: file || null,
      });

      // Populate sender info for broadcasting
      const populated = await Message.findById(message._id)
        .populate("sender", "username avatar status");

      // Update room's lastMessage
      await Room.findByIdAndUpdate(roomId, {
        lastMessage: message._id,
        updatedAt: Date.now(),
      });

      // Broadcast to everyone in the room
      io.to(roomId).emit("new-message", populated);

    } catch (error) {
      console.error("❌ send-message error:", error.message);
      socket.emit("error", { message: error.message });
    }
  });

  // ─── EDIT MESSAGE ───
  socket.on("edit-message", async (data) => {
    try {
      const { messageId, text, roomId } = data;
      const userId = socket.user._id;

      const message = await Message.findById(messageId);
      if (!message) throw new Error("Message not found");
      if (message.sender.toString() !== userId.toString()) {
        throw new Error("You can only edit your own messages");
      }

      message.text = text;
      message.edited = true;
      message.editedAt = new Date();
      await message.save();

      console.log(`✏️  ${socket.user.username} edited message ${messageId}`);

      io.to(roomId).emit("message-edited", {
        messageId: message._id,
        text: message.text,
        edited: true,
        editedAt: message.editedAt,
      });

    } catch (error) {
      console.error("❌ edit-message error:", error.message);
      socket.emit("error", { message: error.message });
    }
  });

  // ─── DELETE MESSAGE ───
  socket.on("delete-message", async (data) => {
    try {
      const { messageId, roomId } = data;
      const userId = socket.user._id;

      const message = await Message.findById(messageId);
      if (!message) throw new Error("Message not found");
      if (message.sender.toString() !== userId.toString()) {
        throw new Error("You can only delete your own messages");
      }

      await Message.findByIdAndDelete(messageId);

      console.log(`🗑️  ${socket.user.username} deleted message ${messageId}`);

      io.to(roomId).emit("message-deleted", { messageId });

    } catch (error) {
      console.error("❌ delete-message error:", error.message);
      socket.emit("error", { message: error.message });
    }
  });
};

module.exports = chatHandler;