// ============================================================
// routes/messageRoutes.js — Message Routes
// ============================================================

const express = require("express");
const router = express.Router();
const messageController = require("../controllers/messageController");
const auth = require("../middleware/auth");

// GET /api/messages/:roomId — Get messages for a room (with pagination)
router.get("/:roomId", auth, messageController.getMessages);

// POST /api/messages — Send a message
router.post("/", auth, messageController.sendMessage);

// PUT /api/messages/:messageId — Edit a message
router.put("/:messageId", auth, messageController.editMessage);

// DELETE /api/messages/:messageId — Delete a message
router.delete("/:messageId", auth, messageController.deleteMessage);

module.exports = router;
