// ============================================================
// services/messageService.js — Message Business Logic
// ============================================================

const Message = require("../models/Message");
const Room = require("../models/Room");
const ApiError = require("../utils/ApiError");

// ─── Send Message ───
const sendMessage = async ({ text, roomId, userId, file }) => {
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

  return populated;
};

// ─── Get Messages (with pagination) ───
const getMessages = async ({ roomId, page = 1, limit = 50 }) => {
  const skip = (page - 1) * limit;

  const messages = await Message.find({ room: roomId })
    .populate("sender", "username avatar status")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  // Return in chronological order
  return messages.reverse();
};

// ─── Edit Message ───
const editMessage = async ({ messageId, text, userId }) => {
  const message = await Message.findById(messageId);

  if (!message) throw new ApiError(404, "Message not found");

  // Only the sender can edit
  if (message.sender.toString() !== userId.toString()) {
    throw new ApiError(403, "You can only edit your own messages");
  }

  message.text = text;
  message.edited = true;
  message.editedAt = new Date();
  await message.save();

  return {
    messageId: message._id,
    text: message.text,
    edited: true,
    editedAt: message.editedAt,
  };
};

// ─── Delete Message ───
const deleteMessage = async ({ messageId, userId }) => {
  const message = await Message.findById(messageId);

  if (!message) throw new ApiError(404, "Message not found");

  if (message.sender.toString() !== userId.toString()) {
    throw new ApiError(403, "You can only delete your own messages");
  }

  await Message.findByIdAndDelete(messageId);
  return { messageId };
};

module.exports = {
  sendMessage,
  getMessages,
  editMessage,
  deleteMessage,
};
