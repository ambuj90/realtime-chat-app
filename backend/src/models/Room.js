// ============================================================
// models/Room.js — Chat Room Database Schema
// ============================================================
//
// WHAT IS A ROOM?
//   A room is a conversation space where users chat.
//   Think of it like:
//     - WhatsApp Group  → "group" room (many people)
//     - WhatsApp DM     → "private" room (two people)
//
// TYPES OF ROOMS:
//
//   GROUP ROOM:
//   ┌─────────────────────────────────┐
//   │ 🏢 General Chat                │
//   │ Members: Alice, Bob, Charlie    │
//   │ Admin: Alice (she created it)   │
//   │ Anyone can send messages here   │
//   └─────────────────────────────────┘
//
//   PRIVATE ROOM:
//   ┌─────────────────────────────────┐
//   │ 🔒 Alice ↔ Bob                 │
//   │ Members: Alice, Bob (only 2)   │
//   │ No one else can join            │
//   └─────────────────────────────────┘
//
// KEY CONCEPT: Array of References (members field)
//
//   members: [{ type: ObjectId, ref: "User" }]
//
//   This creates an ARRAY of user IDs:
//     members: ["id_alice", "id_bob", "id_charlie"]
//
//   This is a "many-to-many" relationship:
//     - One user can be in MANY rooms
//     - One room can have MANY users
//
// LAST MESSAGE (for sidebar preview):
//
//   In the sidebar, you see:
//   ┌─────────────────────────────────┐
//   │ General Chat                    │
//   │ Alice: Hey everyone!  10:30 AM  │ ← This is lastMessage
//   ├─────────────────────────────────┤
//   │ Project X                       │
//   │ Bob: The deadline is...  9:15   │ ← This is lastMessage
//   └─────────────────────────────────┘
//
//   Instead of loading ALL messages for every room just to show
//   the preview, we store a reference to the LAST message.
//   Much faster!
//
// ============================================================

const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema(
  {
    // ═══════════════════════════════════
    // ROOM NAME
    // ═══════════════════════════════════
    // "General", "Random", "Project X", etc.
    // For private rooms, this could be auto-generated
    // like "Alice & Bob"
    name: {
      type: String,
      required: [true, "Room name is required"],
      trim: true,
      maxlength: [50, "Room name cannot exceed 50 characters"],
    },

    // ═══════════════════════════════════
    // ROOM TYPE
    // ═══════════════════════════════════
    // "group"   → multiple people, anyone can be added
    // "private" → exactly 2 people, like a direct message
    //
    // enum: ONLY allows these two values
    // Trying to set type = "public" → Mongoose rejects it
    type: {
      type: String,
      enum: ["group", "private"],
      default: "group",
    },

    // ═══════════════════════════════════
    // DESCRIPTION
    // ═══════════════════════════════════
    // Optional — "This room is for general discussion"
    description: {
      type: String,
      default: "",
      maxlength: [200, "Description cannot exceed 200 characters"],
    },

    // ═══════════════════════════════════
    // MEMBERS — Array of User References
    // ═══════════════════════════════════
    // Every user in this room is listed here by their _id
    //
    // EXAMPLE:
    //   members: [
    //     "507f1f77bcf86cd799439011",  ← Alice's ID
    //     "507f1f77bcf86cd799439012",  ← Bob's ID
    //     "507f1f77bcf86cd799439013",  ← Charlie's ID
    //   ]
    //
    // WITH populate("members"):
    //   members: [
    //     { _id: "...", username: "Alice", avatar: "..." },
    //     { _id: "...", username: "Bob", avatar: "..." },
    //     { _id: "...", username: "Charlie", avatar: "..." },
    //   ]
    //
    // COMMON QUERIES:
    //   Find all rooms a user is in:
    //     Room.find({ members: userId })
    //
    //   Add a user to a room:
    //     Room.findByIdAndUpdate(roomId, { $push: { members: userId } })
    //
    //   Remove a user from a room:
    //     Room.findByIdAndUpdate(roomId, { $pull: { members: userId } })
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // ═══════════════════════════════════
    // ADMIN — Who created/manages this room
    // ═══════════════════════════════════
    // Only the admin can:
    //   - Delete the room
    //   - Remove members
    //   - Change room settings
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Room admin is required"],
    },

    // ═══════════════════════════════════
    // LAST MESSAGE — For sidebar preview
    // ═══════════════════════════════════
    // References the most recent Message in this room
    //
    // Updated every time a new message is sent:
    //   room.lastMessage = newMessage._id;
    //   await room.save();
    //
    // WITH populate:
    //   lastMessage: {
    //     _id: "...",
    //     text: "Hey everyone!",
    //     sender: { username: "Alice" },
    //     createdAt: "2024-01-15T10:30:00"
    //   }
    lastMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Message",
      default: null,
    },
  },
  {
    timestamps: true, // createdAt + updatedAt
  }
);

// ============================================================
// DATABASE INDEX — Fast "Find My Rooms" Query
// ============================================================
//
// The most common query for rooms:
//   "Show me all rooms this user is a member of"
//   Room.find({ members: userId })
//
// Without index: scan EVERY room, check each members array
// With index:    jump directly to rooms containing this user
//
// This is crucial for the sidebar — it loads every time
// the user opens the app!

roomSchema.index({ members: 1 });

// ============================================================
// CREATE & EXPORT THE MODEL
// ============================================================
// Creates a "rooms" collection in MongoDB
//
// COMMON QUERIES (used in later phases):
//
//   // Get all rooms for a user (sidebar)
//   const rooms = await Room
//     .find({ members: userId })
//     .populate("members", "username avatar status")
//     .populate("lastMessage")
//     .sort({ updatedAt: -1 });   ← most recently active first
//
//   // Create a new group room
//   const room = await Room.create({
//     name: "General",
//     type: "group",
//     members: [userId1, userId2, userId3],
//     admin: userId1,
//   });
//
//   // Add member to room
//   await Room.findByIdAndUpdate(roomId, {
//     $push: { members: newUserId }
//   });

const Room = mongoose.model("Room", roomSchema);

module.exports = Room;