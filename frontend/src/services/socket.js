import { io } from "socket.io-client";

let socket = null;

const connectSocket = (token) => {
  if (socket && socket.connected) return socket;

  socket = io("http://localhost:4000", {
    auth: { token },
    transports: ["websocket"],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  socket.on("connect", () => console.log("Socket connected:", socket.id));
  socket.on("connect_error", (error) => console.error("Socket error:", error.message));
  socket.on("disconnect", (reason) => console.log("Socket disconnected:", reason));

  return socket;
};

const disconnectSocket = () => {
  if (socket) { socket.disconnect(); socket = null; }
};

const getSocket = () => socket;

export { connectSocket, disconnectSocket, getSocket };
