// ============================================================
// socket/typingHandler.js — Real-Time Typing Indicators
// ============================================================
//
// WHAT DOES THIS FILE DO?
//   Shows "Alice is typing..." in the chat when Alice types.
//   Just like WhatsApp, iMessage, Slack, Discord, etc.
//
// HOW TYPING INDICATORS WORK:
//
//   1. Alice starts typing in the input box
//        → Frontend emits: "typing-start"
//        → Server tells everyone in room: "Alice is typing"
//
//   2. Alice stops typing (pauses or clears input)
//        → Frontend emits: "typing-stop"
//        → Server tells everyone in room: "Alice stopped typing"
//
//   3. Frontend displays:
//        "Alice is typing..."          (one person)
//        "Alice and Bob are typing..." (two people)
//        "3 people are typing..."      (three+)
//
// WHY socket.to() AND NOT io.to()?
//
//   We use socket.to(roomId) — sends to everyone EXCEPT the sender.
//   Alice doesn't need to see "Alice is typing..." — she already knows!
//
//   socket.to(roomId).emit() → Bob and Carol see "Alice is typing..."
//                               Alice does NOT see this (she's the one typing)
//
// FRONTEND IMPLEMENTATION HINT:
//
//   The frontend handles typing events with a debounce pattern:
//
//   let typingTimeout;
//
//   function handleInputChange(text) {
//     socket.emit("typing-start", { roomId });
//
//     clearTimeout(typingTimeout);
//     typingTimeout = setTimeout(() => {
//       socket.emit("typing-stop", { roomId });
//     }, 2000);  ← stops after 2 seconds of no typing
//   }
//
//   This prevents spamming "typing-start" events on every keystroke.
//   The frontend emits "typing-start" when typing begins,
//   then automatically emits "typing-stop" after 2 seconds of silence.
//
// ============================================================

// ============================================================
// TYPING HANDLER — Register typing events on the socket
// ============================================================

const typingHandler = (io, socket) => {

  // ============================================================
  // TYPING START
  // ============================================================
  //
  // Client emits: socket.emit("typing-start", { roomId })
  // Server does:  Tell everyone else in the room who's typing
  //
  // DATA SENT TO ROOM:
  //   { userId, username }
  //   Frontend uses this to show "Alice is typing..."

  socket.on("typing-start", (data) => {
    const { roomId } = data;

    // ─── Tell everyone in room EXCEPT the sender ───
    socket.to(roomId).emit("user-typing", {
      userId: socket.user._id,
      username: socket.user.username,
    });
    //
    // Frontend: socket.on("user-typing", ({ username }) => {
    //   setTypingUsers(prev => [...prev, username])
    //   // Display: "Alice is typing..."
    // })
  });

  // ============================================================
  // TYPING STOP
  // ============================================================
  //
  // Client emits: socket.emit("typing-stop", { roomId })
  // Server does:  Tell everyone else the user stopped typing
  //
  // WHEN IS THIS EMITTED?
  //   - User stops typing for 2 seconds (debounce timeout)
  //   - User clears the input field
  //   - User sends the message (typing is done!)
  //   - User switches to a different room

  socket.on("typing-stop", (data) => {
    const { roomId } = data;

    // ─── Tell everyone in room EXCEPT the sender ───
    socket.to(roomId).emit("user-stopped-typing", {
      userId: socket.user._id,
      username: socket.user.username,
    });
    //
    // Frontend: socket.on("user-stopped-typing", ({ username }) => {
    //   setTypingUsers(prev => prev.filter(u => u !== username))
    //   // Remove "Alice is typing..."
    // })
  });
};

// ============================================================
// EXPORT
// ============================================================
// Used in socket/index.js:
//   const typingHandler = require("./typingHandler");
//   typingHandler(io, socket);

module.exports = typingHandler;