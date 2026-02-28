// ============================================================
// hooks/useMessages.js — Messages + Notifications (Phase 7)
// ============================================================

import { useEffect, useCallback, useRef } from "react";
import { useChat } from "./useChat";
import { useSocket } from "./useSocket";
import { useAuth } from "./useAuth";
import { useNotification } from "./useNotification";
import messageService from "../services/messageService";

export const useMessages = () => {
  const {
    messages, setMessages, activeRoom,
    loadingMessages, setLoadingMessages,
    hasMoreMessages, setHasMoreMessages,
    page, setPage,
    addMessage, updateMessage, removeMessage,
    updateRoomLastMessage,
    addTypingUser, removeTypingUser, typingUsers,
  } = useChat();

  const { socket } = useSocket();
  const { user } = useAuth();
  const { notifyNewMessage } = useNotification();

  const typingTimeoutRef = useRef(null);

  // ─── Fetch messages when room changes ───
  useEffect(() => {
    if (!activeRoom) return;

    const fetchMessages = async () => {
      setLoadingMessages(true);
      try {
        const data = await messageService.getMessages(activeRoom._id, 1, 50);
        const msgs = data.data || [];
        setMessages(msgs);
        setHasMoreMessages(msgs.length === 50);
        setPage(1);
      } catch (error) {
        console.error("Failed to fetch messages:", error);
      } finally {
        setLoadingMessages(false);
      }
    };

    fetchMessages();
  }, [activeRoom, setMessages, setLoadingMessages, setHasMoreMessages, setPage]);

  // ─── Load more (pagination) ───
  const loadMoreMessages = useCallback(async () => {
    if (!activeRoom || loadingMessages || !hasMoreMessages) return;

    const nextPage = page + 1;
    setLoadingMessages(true);

    try {
      const data = await messageService.getMessages(activeRoom._id, nextPage, 50);
      const older = data.data || [];
      if (older.length < 50) setHasMoreMessages(false);
      setMessages((prev) => [...older, ...prev]);
      setPage(nextPage);
    } catch (error) {
      console.error("Failed to load more messages:", error);
    } finally {
      setLoadingMessages(false);
    }
  }, [activeRoom, loadingMessages, hasMoreMessages, page, setMessages, setLoadingMessages, setHasMoreMessages, setPage]);

  // ─── Socket event listeners ───
  useEffect(() => {
    if (!socket) return;

    // New message
    socket.on("new-message", (message) => {
      if (activeRoom && message.room === activeRoom._id) {
        addMessage(message);
      }
      updateRoomLastMessage(message.room, message);

      // 🔔 Notification sound (only for other users' messages)
      const senderId = message.sender?._id || message.sender;
      const myId = user?.id || user?._id;
      if (senderId !== myId) {
        notifyNewMessage(
          message.sender?.username || "Someone",
          message.text || "Sent a file"
        );
      }
    });

    // Message edited
    socket.on("message-edited", ({ messageId, text, editedAt }) => {
      updateMessage(messageId, { text, edited: true, editedAt });
    });

    // Message deleted
    socket.on("message-deleted", ({ messageId }) => {
      removeMessage(messageId);
    });

    // Typing indicators
    socket.on("user-typing", ({ userId, username }) => {
      if (userId !== user?.id && userId !== user?._id) {
        addTypingUser({ userId, username });
      }
    });

    socket.on("user-stopped-typing", ({ userId }) => {
      removeTypingUser(userId);
    });

    socket.on("user-joined", (data) => console.log("User joined:", data.username));
    socket.on("user-left", (data) => console.log("User left:", data.username));

    return () => {
      socket.off("new-message");
      socket.off("message-edited");
      socket.off("message-deleted");
      socket.off("user-typing");
      socket.off("user-stopped-typing");
      socket.off("user-joined");
      socket.off("user-left");
    };
  }, [socket, activeRoom, user, addMessage, updateMessage, removeMessage, updateRoomLastMessage, addTypingUser, removeTypingUser, notifyNewMessage]);

  // ─── Send message ───
  const sendMessage = useCallback((text) => {
    if (!socket || !activeRoom || !text.trim()) return;
    socket.emit("send-message", { text: text.trim(), roomId: activeRoom._id });

    socket.emit("typing-stop", { roomId: activeRoom._id });
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
  }, [socket, activeRoom]);

  // ─── Edit message ───
  const editMessage = useCallback((messageId, text) => {
    if (!socket || !activeRoom) return;
    socket.emit("edit-message", { messageId, text, roomId: activeRoom._id });
  }, [socket, activeRoom]);

  // ─── Delete message ───
  const deleteMessage = useCallback((messageId) => {
    if (!socket || !activeRoom) return;
    socket.emit("delete-message", { messageId, roomId: activeRoom._id });
  }, [socket, activeRoom]);

  // ─── Typing indicator (debounced) ───
  const handleTyping = useCallback(() => {
    if (!socket || !activeRoom) return;

    if (!typingTimeoutRef.current) {
      socket.emit("typing-start", { roomId: activeRoom._id });
    }

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("typing-stop", { roomId: activeRoom._id });
      typingTimeoutRef.current = null;
    }, 2000);
  }, [socket, activeRoom]);

  return {
    messages, loadingMessages, hasMoreMessages, typingUsers,
    sendMessage, editMessage, deleteMessage, handleTyping, loadMoreMessages,
  };
};
