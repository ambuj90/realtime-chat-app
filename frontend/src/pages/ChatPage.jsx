// ============================================================
// pages/ChatPage.jsx — Full Chat Interface (Phase 7)
// ============================================================
//
// LAYOUT:
//   ┌──────────┬────────────────────────────┬───────────┐
//   │          │      ChatHeader        [🔍]│           │
//   │          ├────────────────────────────┤  Search   │
//   │ Sidebar  │                            │  Panel    │
//   │ (rooms)  │      MessageList           │ (toggle)  │
//   │          │      (with images!)        │           │
//   │          ├────────────────────────────┤           │
//   │          │  TypingIndicator           │           │
//   │          │  [📎] MessageInput [➤]     │           │
//   └──────────┴────────────────────────────┴───────────┘
//
// NEW IN PHASE 7:
//   - File/image upload (📎 button)
//   - Image preview modal (click to enlarge)
//   - Message search (🔍 button)
//   - Notification sounds (new messages)
//
// ============================================================

import { useState } from "react";
import Sidebar from "../components/sidebar/Sidebar";
import ChatHeader from "../components/chat/ChatHeader";
import MessageList from "../components/chat/MessageList";
import MessageInput from "../components/chat/MessageInput";
import TypingIndicator from "../components/chat/TypingIndicator";
import SearchMessages from "../components/chat/SearchMessages";
import ImagePreview from "../components/chat/ImagePreview";
import { useMessages } from "../hooks/useMessages";
import { useChat } from "../hooks/useChat";
import { useSocket } from "../hooks/useSocket";
import "../styles/chat.css";

const ChatPage = () => {
  const { activeRoom } = useChat();
  const { socket } = useSocket();
  const {
    messages,
    loadingMessages,
    hasMoreMessages,
    typingUsers,
    sendMessage,
    editMessage,
    deleteMessage,
    handleTyping,
    loadMoreMessages,
  } = useMessages();

  // ─── Search panel state ───
  const [showSearch, setShowSearch] = useState(false);

  // ─── Image preview state ───
  const [previewImage, setPreviewImage] = useState(null);

  // ─── Send file as message via socket ───
  const handleFileSend = (fileData) => {
    if (!socket || !activeRoom) return;

    socket.emit("send-message", {
      text: "",
      roomId: activeRoom._id,
      file: fileData,
    });
  };

  return (
    <div className="chat-layout">
      {/* Left: Sidebar */}
      <Sidebar />

      {/* Right: Chat Area */}
      <div className="chat-main" style={{ position: "relative" }}>
        {activeRoom ? (
          <>
            {/* Header with search toggle */}
            <ChatHeader
              room={activeRoom}
              onSearchToggle={() => setShowSearch(!showSearch)}
            />

            {/* Messages */}
            <MessageList
              messages={messages}
              loadingMessages={loadingMessages}
              hasMoreMessages={hasMoreMessages}
              onLoadMore={loadMoreMessages}
              onEdit={editMessage}
              onDelete={deleteMessage}
              onImageClick={(url) => setPreviewImage(url)}
            />

            {/* Typing Indicator */}
            <TypingIndicator typingUsers={typingUsers} />

            {/* Input with file attach */}
            <MessageInput
              onSend={sendMessage}
              onTyping={handleTyping}
              onFileSend={handleFileSend}
            />

            {/* Search Panel (slide in from right) */}
            <SearchMessages
              messages={messages}
              isOpen={showSearch}
              onClose={() => setShowSearch(false)}
            />

            {/* Image Preview Modal */}
            <ImagePreview
              imageUrl={previewImage}
              onClose={() => setPreviewImage(null)}
            />
          </>
        ) : (
          <div className="chat-empty">
            <div className="chat-empty-icon">💬</div>
            <h3>Welcome to Chat App</h3>
            <p>Select a room from the sidebar or create a new one to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;
