// ============================================================
// context/ChatContext.jsx — Global Chat State
// ============================================================
//
// WHAT THIS CONTEXT MANAGES:
//   - rooms: list of chat rooms the user belongs to
//   - activeRoom: which room is currently selected
//   - messages: messages for the active room
//   - typingUsers: who is currently typing
//
// WHY A SEPARATE CONTEXT?
//   AuthContext = WHO you are
//   SocketContext = HOW you're connected
//   ChatContext = WHAT you're chatting about
//
// ============================================================

import { createContext, useState, useCallback } from "react";

export const ChatContext = createContext(null);

export const ChatProvider = ({ children }) => {
  // ─── State ───
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [hasMoreMessages, setHasMoreMessages] = useState(true);
  const [page, setPage] = useState(1);

  // ─── Add a new message (from socket or send) ───
  const addMessage = useCallback((message) => {
    setMessages((prev) => {
      // Prevent duplicates
      const exists = prev.find((m) => m._id === message._id);
      if (exists) return prev;
      return [...prev, message];
    });
  }, []);

  // ─── Update a message (edit) ───
  const updateMessage = useCallback((messageId, updates) => {
    setMessages((prev) =>
      prev.map((m) => (m._id === messageId ? { ...m, ...updates } : m))
    );
  }, []);

  // ─── Remove a message (delete) ───
  const removeMessage = useCallback((messageId) => {
    setMessages((prev) => prev.filter((m) => m._id !== messageId));
  }, []);

  // ─── Update room's last message (for sidebar preview) ───
  const updateRoomLastMessage = useCallback((roomId, message) => {
    setRooms((prev) =>
      prev.map((r) =>
        r._id === roomId ? { ...r, lastMessage: message } : r
      )
    );
  }, []);

  // ─── Add a new room ───
  const addRoom = useCallback((room) => {
    setRooms((prev) => {
      const exists = prev.find((r) => r._id === room._id);
      if (exists) return prev;
      return [room, ...prev];
    });
  }, []);

  // ─── Clear messages when switching rooms ───
  const clearMessages = useCallback(() => {
    setMessages([]);
    setPage(1);
    setHasMoreMessages(true);
  }, []);

  // ─── Typing users management ───
  const addTypingUser = useCallback((user) => {
    setTypingUsers((prev) => {
      const exists = prev.find((u) => u.userId === user.userId);
      if (exists) return prev;
      return [...prev, user];
    });
  }, []);

  const removeTypingUser = useCallback((userId) => {
    setTypingUsers((prev) => prev.filter((u) => u.userId !== userId));
  }, []);

  const value = {
    rooms,
    setRooms,
    activeRoom,
    setActiveRoom,
    messages,
    setMessages,
    typingUsers,
    loadingMessages,
    setLoadingMessages,
    hasMoreMessages,
    setHasMoreMessages,
    page,
    setPage,
    addMessage,
    updateMessage,
    removeMessage,
    updateRoomLastMessage,
    addRoom,
    clearMessages,
    addTypingUser,
    removeTypingUser,
  };

  return (
    <ChatContext.Provider value={value}>{children}</ChatContext.Provider>
  );
};
