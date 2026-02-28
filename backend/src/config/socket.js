// ============================================================
// config/socket.js — Socket.IO Server Setup + Authentication
// ============================================================
//
// WHAT IS SOCKET.IO?
//   Socket.IO enables REAL-TIME, BIDIRECTIONAL communication
//   between the browser and the server.
//
//   REST API = Walkie-talkie (one speaks, other listens, take turns)
//   Socket.IO = Phone call (both can talk at the same time)
//
//   REST API:
//     Client: "GET /messages" → Server: "Here are the messages"
//     (Client must ASK every time)
//
//   Socket.IO:
//     Server: "Hey! New message just arrived!" → Client: "Got it!"
//     (Server PUSHES without client asking)
//
// HOW SOCKET.IO WORKS:
//
//   1. Client connects:
//      const socket = io("http://localhost:4000");
//
//   2. Client sends event:
//      socket.emit("send-message", { text: "Hello!" });
//
//   3. Server receives event:
//      socket.on("send-message", (data) => { ... });
//
//   4. Server sends event to everyone:
//      io.to("room-123").emit("new-message", message);
//
//   5. Client receives event:
//      socket.on("new-message", (message) => { updateUI(message) });
//
// SOCKET AUTHENTICATION:
//
//   Just like REST API routes need JWT tokens,
//   socket connections also need authentication.
//
//   Without auth: Anyone could connect and listen to messages!
//
//   HOW:
//     1. Client sends JWT token during connection:
//        io("http://localhost:4000", { auth: { token: "eyJ..." } })
//
//     2. Server middleware verifies the token BEFORE allowing connection
//
//     3. If valid → connection allowed, user info attached to socket
//        If invalid → connection rejected
//
// ============================================================

const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const config = require("./env");
const User = require("../models/User");

// ============================================================
// INITIALIZE SOCKET.IO
// ============================================================
//
// WHY DOES SOCKET.IO NEED THE HTTP SERVER?
//   Socket.IO doesn't work directly with Express.
//   It needs the raw HTTP server to "upgrade" connections.
//
//   Normal HTTP: Client connects → gets response → disconnects
//   WebSocket:   Client connects → stays connected → real-time!
//
//   Socket.IO uses the HTTP server to perform this "upgrade"
//   from regular HTTP to a persistent WebSocket connection.
//
// WHAT IS cors IN SOCKET.IO?
//   Same as Express CORS — allows the React frontend
//   (running on port 3000) to connect to the backend (port 4000).
//   Without it, the browser blocks the connection.

const initializeSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: config.clientUrl,
      //       ↑ "http://localhost:3000" from .env
      //       Only our React app can connect
      methods: ["GET", "POST"],
    },
  });

  // ============================================================
  // SOCKET AUTHENTICATION MIDDLEWARE
  // ============================================================
  //
  // This runs ONCE when a client tries to connect.
  // It verifies the JWT token BEFORE the connection is established.
  //
  // FLOW:
  //   1. Client sends: io("url", { auth: { token: "eyJ..." } })
  //   2. This middleware extracts the token
  //   3. Verifies it with jwt.verify()
  //   4. Finds the user in the database
  //   5. Attaches user to socket.user
  //   6. Calls next() to allow connection
  //
  // io.use() vs app.use():
  //   app.use() = middleware for HTTP requests (Express)
  //   io.use()  = middleware for socket connections (Socket.IO)
  //
  //   Same concept, different transport!

  io.use(async (socket, next) => {
    try {
      // ─── Step 1: Extract token ───
      const token = socket.handshake.auth.token;
      //                   ↑ handshake = the initial connection request
      //                     auth = the auth object sent by the client
      //                     token = the JWT string

      if (!token) {
        return next(new Error("Authentication required"));
        //          ↑ Passing an Error to next() REJECTS the connection
      }

      // ─── Step 2: Verify token ───
      const decoded = jwt.verify(token, config.jwtSecret);
      //                          ↑ Same secret used to CREATE the token
      //                            If someone tampered with the token,
      //                            this will throw an error

      // ─── Step 3: Find user in database ───
      const user = await User.findById(decoded.id);
      if (!user) {
        return next(new Error("User not found"));
      }

      // ─── Step 4: Attach user to socket ───
      // Now every socket event handler can access socket.user
      // Just like req.user in Express!
      socket.user = {
        _id: user._id,
        username: user.username,
        avatar: user.avatar,
      };

      // ─── Step 5: Allow connection ───
      next();
      //  ↑ Calling next() WITHOUT an error = connection approved!

    } catch (error) {
      // Token is invalid or expired
      next(new Error("Invalid or expired token"));
      //  ↑ Calling next() WITH an error = connection rejected!
    }
  });

  return io;
};

// ============================================================
// EXPORT
// ============================================================
// Used in server.js:
//   const { initializeSocket } = require("./src/config/socket");
//   const io = initializeSocket(httpServer);

module.exports = { initializeSocket };