// ============================================================
// services/roomService.js — Room Business Logic
// ============================================================

const Room = require("../models/Room");
const ApiError = require("../utils/ApiError");

// CREATE ROOM
const createRoom = async ({ name, type, description, userId }) => {
  const room = await Room.create({
    name,
    type: type || "group",
    description: description || "",
    admin: userId,
    members: [userId],
  });

  const populatedRoom = await Room.findById(room._id)
    .populate("members", "username avatar status")
    .populate("admin", "username avatar");

  return populatedRoom;
};

// GET USER'S ROOMS (sidebar)
const getUserRooms = async (userId) => {
  const rooms = await Room.find({ members: userId })
    .populate("members", "username avatar status")
    .populate("admin", "username avatar")
    .populate({
      path: "lastMessage",
      populate: {
        path: "sender",
        select: "username",
      },
    })
    .sort({ updatedAt: -1 });

  return rooms;
};

// GET ALL ROOMS (browse & join)
const getAllRooms = async () => {
  const rooms = await Room.find()
    .populate("members", "username email status")
    .populate({
      path: "lastMessage",
      populate: {
        path: "sender",
        select: "username",
      },
    })
    .sort({ createdAt: -1 });
  return rooms;
};

// GET SINGLE ROOM
const getRoomById = async (roomId, userId) => {
  const room = await Room.findById(roomId)
    .populate("members", "username avatar status")
    .populate("admin", "username avatar")
    .populate({
      path: "lastMessage",
      populate: {
        path: "sender",
        select: "username",
      },
    });

  if (!room) {
    throw new ApiError(404, "Room not found");
  }

  const isMember = room.members.some(
    (member) => member._id.toString() === userId.toString()
  );

  if (!isMember) {
    throw new ApiError(403, "You are not a member of this room");
  }

  return room;
};

// JOIN ROOM
const joinRoom = async ({ roomId, userId }) => {
  const room = await Room.findById(roomId);

  if (!room) {
    throw new ApiError(404, "Room not found");
  }

  if (room.type === "private") {
    throw new ApiError(403, "Cannot join a private room. You must be invited.");
  }

  const isMember = room.members.some(
    (member) => member.toString() === userId.toString()
  );

  if (isMember) {
    throw new ApiError(400, "You are already a member of this room");
  }

  const updatedRoom = await Room.findByIdAndUpdate(
    roomId,
    { $push: { members: userId } },
    { new: true }
  )
    .populate("members", "username avatar status")
    .populate("admin", "username avatar");

  return updatedRoom;
};

// LEAVE ROOM
const leaveRoom = async ({ roomId, userId }) => {
  const room = await Room.findById(roomId);

  if (!room) {
    throw new ApiError(404, "Room not found");
  }

  const isMember = room.members.some(
    (member) => member.toString() === userId.toString()
  );

  if (!isMember) {
    throw new ApiError(400, "You are not a member of this room");
  }

  if (room.admin.toString() === userId.toString()) {
    throw new ApiError(400, "Admin cannot leave the room. Delete the room instead.");
  }

  const updatedRoom = await Room.findByIdAndUpdate(
    roomId,
    { $pull: { members: userId } },
    { new: true }
  )
    .populate("members", "username avatar status")
    .populate("admin", "username avatar");

  return updatedRoom;
};

module.exports = {
  createRoom,
  getUserRooms,
  getAllRooms,
  getRoomById,
  joinRoom,
  leaveRoom,
};
