// ============================================================
// components/chat/FileUpload.jsx — Drag-and-Drop File Upload
// ============================================================

import { useState, useRef } from "react";
import api from "../../services/api";

const FileUpload = ({ onFileUploaded, disabled }) => {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  // ─── Handle file selection (click or drop) ───
  const handleFile = async (file) => {
    if (!file) return;

    // Validate size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert("File too large. Max 5MB.");
      return;
    }

    // Validate type
    const allowed = ["image/jpeg", "image/png", "image/gif", "image/webp", "application/pdf", "text/plain"];
    if (!allowed.includes(file.type)) {
      alert("File type not allowed. Use: JPEG, PNG, GIF, WebP, PDF, or TXT");
      return;
    }

    // Upload
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.data.success) {
        onFileUploaded(response.data.data);
      }
    } catch (error) {
      console.error("Upload failed:", error);
      alert("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  // ─── Drag events ───
  const handleDragOver = (e) => { e.preventDefault(); setDragging(true); };
  const handleDragLeave = () => setDragging(false);
  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  // ─── Click to select ───
  const handleClick = () => fileInputRef.current?.click();
  const handleInputChange = (e) => {
    const file = e.target.files[0];
    handleFile(file);
    e.target.value = ""; // Reset for same file re-upload
  };

  return (
    <>
      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleInputChange}
        style={{ display: "none" }}
        accept="image/*,.pdf,.txt"
      />

      {/* Attach button */}
      <button
        type="button"
        onClick={handleClick}
        disabled={disabled || uploading}
        title="Attach file"
        style={{
          width: 40, height: 40, borderRadius: "50%",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "var(--text-secondary)", fontSize: "1.2rem",
          transition: "all 150ms ease", flexShrink: 0,
          background: uploading ? "var(--bg-tertiary)" : "transparent",
        }}
      >
        {uploading ? "⏳" : "📎"}
      </button>

      {/* Drag overlay (full chat area) */}
      {dragging && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          style={{
            position: "fixed", inset: 0, zIndex: 999,
            background: "rgba(79, 70, 229, 0.1)",
            border: "3px dashed var(--primary)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "1.25rem", color: "var(--primary)", fontWeight: 600,
          }}
        >
          Drop file here to send
        </div>
      )}
    </>
  );
};

export default FileUpload;
