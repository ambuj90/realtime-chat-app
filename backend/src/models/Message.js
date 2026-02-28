// ============================================================
// models/Message.js — Message Database Schema (Phase 7)
// ============================================================

const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    // ─── Text content ───
    text: {
      type: String,
      maxlength: [2000, "Message cannot exceed 2000 characters"],
      trim: true,
      default: "",
      // NOT required anymore — file-only messages have no text
    },

    // ─── Who sent this ───
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Sender is required"],
    },

    // ─── Which room ───
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: [true, "Room is required"],
    },

    // ─── Message type ───
    type: {
      type: String,
      enum: ["text", "image", "file"],
      default: "text",
    },

    // ─── File URL (legacy field — kept for backward compat) ───
    fileUrl: {
      type: String,
      default: "",
    },

    // ─── File attachment (Phase 7 — full file metadata) ───
    file: {
      url: { type: String },
      originalName: { type: String },
      mimetype: { type: String },
      size: { type: Number },
      type: { type: String, enum: ["image", "pdf", "file"] },
    },

    // ─── Read receipts ───
    readBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // ─── Edit tracking ───
    edited: {
      type: Boolean,
      default: false,
    },

    editedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Index for fast room message queries
messageSchema.index({ room: 1, createdAt: -1 });

const Message = mongoose.model("Message", messageSchema);

module.exports = Message;