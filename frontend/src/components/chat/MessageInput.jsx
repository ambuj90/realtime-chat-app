// ============================================================
// components/chat/MessageInput.jsx — Input + Send + File Attach
// ============================================================

import { useState } from "react";
import FileUpload from "./FileUpload";

const MessageInput = ({ onSend, onTyping, onFileSend }) => {
  const [text, setText] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text);
    setText("");
  };

  const handleChange = (e) => {
    setText(e.target.value);
    if (onTyping) onTyping();
  };

  // ─── When file is uploaded, send it as a message ───
  const handleFileUploaded = (fileData) => {
    if (onFileSend) {
      onFileSend(fileData);
    }
  };

  return (
    <div className="message-input-container">
      <form className="message-input-form" onSubmit={handleSubmit}>
        {/* File attach button */}
        <FileUpload onFileUploaded={handleFileUploaded} />

        {/* Text input */}
        <input
          type="text"
          placeholder="Type a message..."
          value={text}
          onChange={handleChange}
          autoComplete="off"
        />

        {/* Send button */}
        <button
          type="submit"
          className="send-btn"
          disabled={!text.trim()}
          title="Send message"
        >
          ➤
        </button>
      </form>
    </div>
  );
};

export default MessageInput;
