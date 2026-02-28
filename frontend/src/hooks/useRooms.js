// ============================================================
// hooks/useRooms.js — Room Operations + Socket Events
// ============================================================
//
// This hook handles:
//   - Fetching rooms from API on mount
//   - Creating new rooms (API + socket)
//   - Joining/leaving rooms (socket)
//   - Listening for room-created events from other users
//
// ============================================================

import { useEffect, useCallback } from "react";
import { useChat } from "./useChat";
import { useSocket } from "./useSocket";
import { useAuth } from "./useAuth";
import roomService from "../services/roomService";

export const useRooms = () => {
  const { rooms, setRooms, activeRoom, setActiveRoom, clearMessages, addRoom } = useChat();
  const { socket } = useSocket();
  const { user } = useAuth();

  // ─── Fetch rooms on mount ───
  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const data = await roomService.getRooms();
        setRooms(data.data || []);
      } catch (error) {
        console.error("Failed to fetch rooms:", error);
      }
    };
    fetchRooms();
  }, [setRooms]);

  // ─── Listen for new rooms created by other users ───
  useEffect(() => {
    if (!socket) return;

    socket.on("room-created", (room) => {
      addRoom(room);
    });

    return () => {
      socket.off("room-created");
    };
  }, [socket, addRoom]);

  // ─── Select a room ───
  const selectRoom = useCallback(
    (room) => {
      // Leave previous room's socket channel
      if (activeRoom && socket) {
        socket.emit("leave-room", { roomId: activeRoom._id });
      }

      // Set new active room
      setActiveRoom(room);
      clearMessages();

      // Join new room's socket channel
      if (socket && room) {
        socket.emit("join-room", { roomId: room._id });
      }
    },
    [activeRoom, socket, setActiveRoom, clearMessages]
  );

  // ─── Create a new room ───
  const createRoom = useCallback(
    async (name, type = "group") => {
      try {
        const data = await roomService.createRoom({ name, type });
        const newRoom = data.data;

        // Add to local state
        addRoom(newRoom);

        // Notify other users via socket
        if (socket) {
          socket.emit("create-room", newRoom);
        }

        return newRoom;
      } catch (error) {
        console.error("Failed to create room:", error);
        throw error;
      }
    },
    [socket, addRoom]
  );

  // ─── Join an existing room ───
  const joinRoom = useCallback(
    async (roomId) => {
      try {
        const data = await roomService.joinRoom(roomId);
        // Refresh rooms list
        const roomsData = await roomService.getRooms();
        setRooms(roomsData.data || []);
        return data;
      } catch (error) {
        console.error("Failed to join room:", error);
        throw error;
      }
    },
    [setRooms]
  );

  return {
    rooms,
    activeRoom,
    selectRoom,
    createRoom,
    joinRoom,
  };
};
