// ============================================================
// components/chat/MessageBubble.jsx — Message with Image/File
// ============================================================

import { useState } from "react";
import Avatar from "../common/Avatar";
import { formatTime } from "../../utils/formatDate";

const MessageBubble = ({ message, isOwn, onEdit, onDelete, onImageClick }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(message.text || "");

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (editText.trim() && editText !== message.text) {
      onEdit(message._id, editText.trim());
    }
    setIsEditing(false);
  };

  const handleEditCancel = () => {
    setEditText(message.text || "");
    setIsEditing(false);
  };

  // ─── Check if message has a file/image ───
  const hasFile = message.file && message.file.url;
  const isImage = hasFile && message.file.type === "image";
  const fileUrl = hasFile
    ? (message.file.url.startsWith("http") ? message.file.url : `http://localhost:4000${message.file.url}`)
    : null;

  return (
    <div className={`message-wrapper ${isOwn ? "own" : ""}`}>
      {/* Avatar (other users only) */}
      {!isOwn && (
        <Avatar username={message.sender?.username || "?"} size={32} />
      )}

      {/* Bubble */}
      <div className={`message-bubble ${isOwn ? "own" : "other"}`}>
        {/* Sender name */}
        {!isOwn && (
          <div className="message-sender">
            {message.sender?.username || "Unknown"}
          </div>
        )}

        {/* Image attachment */}
        {isImage && (
          <div
            style={{ marginBottom: "0.5rem", cursor: "pointer" }}
            onClick={() => onImageClick && onImageClick(message.file.url)}
          >
            <img
              src={fileUrl}
              alt={message.file.originalName || "Image"}
              style={{
                maxWidth: "250px", maxHeight: "200px",
                borderRadius: "var(--radius-md)",
                objectFit: "cover",
              }}
            />
          </div>
        )}

        {/* File attachment (non-image) */}
        {hasFile && !isImage && (
          <a
            href={fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "flex", alignItems: "center", gap: "0.5rem",
              padding: "0.5rem", marginBottom: "0.25rem",
              background: isOwn ? "rgba(255,255,255,0.15)" : "var(--bg-secondary)",
              borderRadius: "var(--radius-sm)", textDecoration: "none",
              color: isOwn ? "white" : "var(--text-primary)",
              fontSize: "0.8rem",
            }}
          >
            📄 {message.file.originalName || "File"}
            <span style={{ fontSize: "0.65rem", opacity: 0.7 }}>
              {formatFileSize(message.file.size)}
            </span>
          </a>
        )}

        {/* Text or edit form */}
        {isEditing ? (
          <form onSubmit={handleEditSubmit} style={{ display: "flex", gap: "4px" }}>
            <input
              type="text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              autoFocus
              style={{
                padding: "4px 8px", fontSize: "0.875rem", borderRadius: "4px",
                border: "1px solid rgba(255,255,255,0.3)",
                background: "rgba(255,255,255,0.1)", color: "inherit",
              }}
              onKeyDown={(e) => { if (e.key === "Escape") handleEditCancel(); }}
            />
            <button type="submit" style={{ fontSize: "0.75rem", color: "inherit" }}>✓</button>
            <button type="button" onClick={handleEditCancel} style={{ fontSize: "0.75rem", color: "inherit" }}>✕</button>
          </form>
        ) : (
          message.text && <div className="message-text">{message.text}</div>
        )}

        {/* Time + edited badge */}
        <div className="message-meta">
          <span className="message-time">{formatTime(message.createdAt)}</span>
          {message.edited && <span className="message-edited">edited</span>}
        </div>
      </div>

      {/* Edit/Delete actions */}
      {isOwn && !isEditing && (
        <div className="message-actions">
          {message.text && (
            <button onClick={() => setIsEditing(true)} title="Edit">✎</button>
          )}
          <button className="delete" onClick={() => onDelete(message._id)} title="Delete">🗑</button>
        </div>
      )}
    </div>
  );
};

// ─── Format file size ───
const formatFileSize = (bytes) => {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export default MessageBubble;
