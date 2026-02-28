// ============================================================
// socket/roomHandler.js — Real-Time Room Events
// ============================================================
//
// WHAT DOES THIS FILE DO?
//   Handles all ROOM-related socket events:
//     - join-room   → user enters a chat room
//     - leave-room  → user exits a chat room
//     - create-room → user creates a new room
//
// KEY CONCEPT: SOCKET.IO ROOMS
//
//   Socket.IO has its own concept of "rooms" — separate from our
//   MongoDB Room documents!
//
//   MongoDB Room  = permanent data (stored in database)
//   Socket.IO Room = temporary group (exists only while server runs)
//
//   THINK OF IT LIKE THIS:
//     MongoDB Room  = the physical room (walls, door, address)
//     Socket.IO Room = the people currently INSIDE the room
//
//   A user can be a MEMBER of a MongoDB room (permanent)
//   but not currently IN the Socket.IO room (they're offline
//   or looking at a different room).
//
//   socket.join("room-123")  → user is now IN the Socket.IO room
//   socket.leave("room-123") → user is no longer IN the Socket.IO room
//
//   io.to("room-123").emit() → only reaches users who did socket.join()
//
// WHY BOTH?
//   MongoDB tracks permanent membership (who CAN access the room)
//   Socket.IO tracks active presence (who IS in the room right now)
//
//   Example:
//     Alice is a member of "General Chat" (MongoDB) ← permanent
//     Alice opens "General Chat" tab (socket.join)  ← active
//     Alice switches to "Random" tab (socket.leave "General", join "Random")
//     Alice is still a MEMBER of General, but not actively IN it
//
// ============================================================

const roomService = require("../services/roomService");

// ============================================================
// ROOM HANDLER — Register room events on the socket
// ============================================================

const roomHandler = (io, socket, onlineUsers) => {

  // ============================================================
  // JOIN ROOM
  // ============================================================
  //
  // Client emits: socket.emit("join-room", { roomId })
  //
  // This does TWO things:
  //   1. socket.join(roomId) → subscribe to Socket.IO room (receive events)
  //   2. Notify others in the room that someone joined
  //
  // WHEN IS THIS CALLED?
  //   - When user clicks on a room in the sidebar
  //   - When user first opens the app (auto-join their rooms)
  //
  // NOTE: This does NOT add the user as a MongoDB member.
  //   They should already be a member (via REST API POST /rooms/:id/join).
  //   This just "tunes them in" to receive real-time events for that room.
  //
  //   Think of it like:
  //     REST API join  = getting a key to the room (permanent access)
  //     Socket.IO join = walking into the room (start hearing conversations)

  socket.on("join-room", async (data) => {
    try {
      const { roomId } = data;
      const userId = socket.user._id;
      const username = socket.user.username;

      // ─── Subscribe to Socket.IO room ───
      socket.join(roomId);
      //           ↑ Now this socket receives all events sent to this roomId
      //             io.to(roomId).emit("anything") → this user will get it

      console.log(`📥 ${username} joined room: ${roomId}`);

      // ─── Notify others in the room ───
      // socket.to() = everyone in room EXCEPT the sender
      // (The sender already knows they joined — don't need to tell them)
      socket.to(roomId).emit("user-joined", {
        userId,
        username,
        roomId,
      });
      //
      // Frontend: socket.on("user-joined", ({ username }) => {
      //   showNotification(`${username} joined the room`)
      // })

    } catch (error) {
      socket.emit("error", { message: error.message });
    }
  });

  // ============================================================
  // LEAVE ROOM
  // ============================================================
  //
  // Client emits: socket.emit("leave-room", { roomId })
  //
  // This does TWO things:
  //   1. socket.leave(roomId) → unsubscribe from Socket.IO room
  //   2. Notify others that someone left
  //
  // WHEN IS THIS CALLED?
  //   - When user switches to a different room
  //   - When user closes the app
  //
  // NOTE: This does NOT remove them as a MongoDB member.
  //   They're still a member — just not actively listening.
  //
  //   Think of it like:
  //     REST API leave  = returning the key (lose permanent access)
  //     Socket.IO leave = walking out of the room (stop hearing conversations)

  socket.on("leave-room", async (data) => {
    try {
      const { roomId } = data;
      const username = socket.user.username;

      // ─── Unsubscribe from Socket.IO room ───
      socket.leave(roomId);
      //             ↑ This socket no longer receives events for this room

      console.log(`📤 ${username} left room: ${roomId}`);

      // ─── Notify others ───
      socket.to(roomId).emit("user-left", {
        userId: socket.user._id,
        username,
        roomId,
      });

    } catch (error) {
      socket.emit("error", { message: error.message });
    }
  });

  // ============================================================
  // CREATE ROOM
  // ============================================================
  //
  // Client emits: socket.emit("create-room", { name, type })
  //
  // FLOW:
  //   1. Create room in database (via roomService)
  //   2. Auto-join the creator to the Socket.IO room
  //   3. Notify ALL connected users about the new room
  //      (so it appears in everyone's sidebar)
  //
  // WHY io.emit() AND NOT io.to()?
  //   When a new room is created, it should appear in
  //   EVERYONE's sidebar (if it's a group room), not just
  //   people who are already in some specific room.
  //   io.emit() sends to ALL connected sockets.

  socket.on("create-room", async (data) => {
    try {
      const { name, type } = data;
      const userId = socket.user._id;

      // ─── Create room in database ───
      const room = await roomService.createRoom({ name, type, userId });

      // ─── Auto-join creator to the Socket.IO room ───
      socket.join(room._id.toString());

      // ─── Notify everyone about the new room ───
      io.emit("room-created", room);
      //
      // Frontend: socket.on("room-created", (room) => {
      //   setRooms(prev => [...prev, room])  ← adds to sidebar
      // })

    } catch (error) {
      socket.emit("error", { message: error.message });
    }
  });
};

// ============================================================
// EXPORT
// ============================================================
// Used in socket/index.js:
//   const roomHandler = require("./roomHandler");
//   roomHandler(io, socket, onlineUsers);

module.exports = roomHandler;