// ============================================================
// controllers/roomController.js — Room Request Handlers
// ============================================================

const roomService = require("../services/roomService");

// CREATE ROOM — POST /api/rooms
const createRoom = async (req, res, next) => {
  try {
    const { name, type } = req.body;
    const userId = req.user._id;
    const room = await roomService.createRoom({ name, type, userId });
    res.status(201).json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
};

// GET MY ROOMS — GET /api/rooms
const getMyRooms = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const rooms = await roomService.getUserRooms(userId);
    res.status(200).json({ success: true, count: rooms.length, data: rooms });
  } catch (error) {
    next(error);
  }
};

// GET ALL ROOMS (browse) — GET /api/rooms/all
const getAllRooms = async (req, res, next) => {
  try {
    const rooms = await roomService.getAllRooms();
    res.status(200).json({ success: true, data: rooms });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE ROOM — GET /api/rooms/:roomId
const getRoomById = async (req, res, next) => {
  try {
    const { roomId } = req.params;
    const userId = req.user._id;
    const room = await roomService.getRoomById(roomId, userId);
    res.status(200).json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
};

// JOIN ROOM — POST /api/rooms/:roomId/join
const joinRoom = async (req, res, next) => {
  try {
    const { roomId } = req.params;
    const userId = req.user._id;
    const room = await roomService.joinRoom({ roomId, userId });
    res.status(200).json({ success: true, message: "Joined room successfully", data: room });
  } catch (error) {
    next(error);
  }
};

// LEAVE ROOM — POST /api/rooms/:roomId/leave
const leaveRoom = async (req, res, next) => {
  try {
    const { roomId } = req.params;
    const userId = req.user._id;
    const room = await roomService.leaveRoom({ roomId, userId });
    res.status(200).json({ success: true, message: "Left room successfully", data: room });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createRoom,
  getMyRooms,
  getAllRooms,
  getRoomById,
  joinRoom,
  leaveRoom,
};