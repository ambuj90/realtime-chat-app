import { createContext, useState, useEffect, useContext, useCallback } from "react";
import { connectSocket, disconnectSocket, getSocket } from "../services/socket";
import { AuthContext } from "./AuthContext";

export const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { token, isAuthenticated } = useContext(AuthContext);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);

  useEffect(() => {
    if (isAuthenticated && token) {
      const socket = connectSocket(token);

      socket.on("connect", () => setIsConnected(true));
      socket.on("disconnect", () => setIsConnected(false));
      socket.on("users-online", (users) => setOnlineUsers(users));
      socket.on("error", (error) => console.error("Socket error:", error.message));
    }

    return () => {
      const socket = getSocket();
      if (socket) {
        socket.off("connect");
        socket.off("disconnect");
        socket.off("users-online");
        socket.off("error");
      }
      if (!isAuthenticated) {
        disconnectSocket();
        setOnlineUsers([]);
        setIsConnected(false);
      }
    };
  }, [token, isAuthenticated]);

  const isUserOnline = useCallback(
    (userId) => onlineUsers.some((u) => (u.userId || u) === userId),
    [onlineUsers]
  );

  const value = { socket: getSocket(), isConnected, onlineUsers, isUserOnline };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};
