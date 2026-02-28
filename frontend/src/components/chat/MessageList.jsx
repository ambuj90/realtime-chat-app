// ============================================================
// components/chat/MessageList.jsx — Scrollable Message Container
// ============================================================

import { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";
import { useAuth } from "../../hooks/useAuth";
import { formatMessageDate } from "../../utils/formatDate";

const MessageList = ({ messages, loadingMessages, hasMoreMessages, onLoadMore, onEdit, onDelete, onImageClick }) => {
  const { user } = useAuth();
  const bottomRef = useRef(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // Group messages by date
  const getDateKey = (dateString) => new Date(dateString).toDateString();
  let lastDate = null;

  return (
    <div className="message-list">
      {/* Load More */}
      {hasMoreMessages && (
        <div className="load-more-btn">
          <button onClick={onLoadMore} disabled={loadingMessages}>
            {loadingMessages ? "Loading..." : "↑ Load older messages"}
          </button>
        </div>
      )}

      {/* Loading */}
      {loadingMessages && messages.length === 0 && (
        <div className="message-list-loading">Loading messages...</div>
      )}

      {/* Empty */}
      {!loadingMessages && messages.length === 0 && (
        <div className="message-list-loading">No messages yet. Say hello! 👋</div>
      )}

      {/* Messages */}
      {messages.map((message) => {
        const dateKey = getDateKey(message.createdAt);
        let showDate = false;
        if (dateKey !== lastDate) { showDate = true; lastDate = dateKey; }

        const isOwn =
          (user?.id && message.sender?._id === user.id) ||
          (user?._id && message.sender?._id === user._id);

        return (
          <div key={message._id}>
            {showDate && (
              <div className="date-separator">
                <span>{formatMessageDate(message.createdAt)}</span>
              </div>
            )}
            <MessageBubble
              message={message}
              isOwn={isOwn}
              onEdit={onEdit}
              onDelete={onDelete}
              onImageClick={onImageClick}
            />
          </div>
        );
      })}

      <div ref={bottomRef} />
    </div>
  );
};

export default MessageList;
