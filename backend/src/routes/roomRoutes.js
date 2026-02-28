// ============================================================
// routes/roomRoutes.js — Room Routes
// ============================================================

const express = require("express");
const router = express.Router();
const roomController = require("../controllers/roomController");
const auth = require("../middleware/auth");

// POST /api/rooms — Create a new room
router.post("/", auth, roomController.createRoom);

// GET /api/rooms — Get rooms user has joined
router.get("/", auth, roomController.getMyRooms);

// GET /api/rooms/all — Browse all rooms (for join feature)
router.get("/all", auth, roomController.getAllRooms);

// GET /api/rooms/:roomId — Get single room
router.get("/:roomId", auth, roomController.getRoomById);

// POST /api/rooms/:roomId/join — Join a room
router.post("/:roomId/join", auth, roomController.joinRoom);

// POST /api/rooms/:roomId/leave — Leave a room
router.post("/:roomId/leave", auth, roomController.leaveRoom);

module.exports = router;
