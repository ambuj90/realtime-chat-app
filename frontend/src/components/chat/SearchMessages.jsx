// ============================================================
// components/chat/SearchMessages.jsx — Search Within Messages
// ============================================================

import { useState, useMemo } from "react";
import { formatTime } from "../../utils/formatDate";

const SearchMessages = ({ messages, isOpen, onClose }) => {
  const [query, setQuery] = useState("");

  // ─── Filter messages by search query ───
  const results = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return messages.filter((m) =>
      m.text?.toLowerCase().includes(q)
    );
  }, [query, messages]);

  if (!isOpen) return null;

  return (
    <div style={{
      position: "absolute", top: 0, right: 0, bottom: 0,
      width: "320px", background: "var(--bg-primary)",
      borderLeft: "1px solid var(--border-color)",
      zIndex: 100, display: "flex", flexDirection: "column",
      boxShadow: "var(--shadow-lg)",
    }}>
      {/* Header */}
      <div style={{
        padding: "1rem", borderBottom: "1px solid var(--border-color)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <h4 style={{ fontSize: "0.875rem", fontWeight: 600 }}>Search Messages</h4>
        <button onClick={onClose} style={{ fontSize: "1.1rem", color: "var(--text-secondary)" }}>✕</button>
      </div>

      {/* Search Input */}
      <div style={{ padding: "0.75rem" }}>
        <input
          type="text"
          placeholder="Search messages..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
          style={{
            background: "var(--bg-tertiary)", border: "none",
            padding: "0.5rem 0.75rem", borderRadius: "var(--radius-full)",
            fontSize: "0.875rem", width: "100%",
          }}
        />
      </div>

      {/* Results */}
      <div style={{ flex: 1, overflowY: "auto", padding: "0 0.75rem" }}>
        {query.trim() && results.length === 0 && (
          <p style={{ textAlign: "center", color: "var(--text-light)", fontSize: "0.875rem", padding: "1rem" }}>
            No messages found
          </p>
        )}

        {results.map((msg) => (
          <div key={msg._id} style={{
            padding: "0.75rem", marginBottom: "0.5rem",
            background: "var(--bg-secondary)", borderRadius: "var(--radius-md)",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.25rem" }}>
              <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--primary)" }}>
                {msg.sender?.username || "Unknown"}
              </span>
              <span style={{ fontSize: "0.65rem", color: "var(--text-light)" }}>
                {formatTime(msg.createdAt)}
              </span>
            </div>
            <p style={{ fontSize: "0.8rem", color: "var(--text-primary)", wordBreak: "break-word" }}>
              {highlightText(msg.text, query)}
            </p>
          </div>
        ))}

        {!query.trim() && (
          <p style={{ textAlign: "center", color: "var(--text-light)", fontSize: "0.875rem", padding: "1rem" }}>
            Type to search messages
          </p>
        )}
      </div>
    </div>
  );
};

// ─── Highlight matching text ───
const highlightText = (text, query) => {
  if (!query.trim()) return text;

  const parts = text.split(new RegExp(`(${escapeRegex(query)})`, "gi"));

  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <mark key={i} style={{ background: "var(--primary-light)", padding: "0 2px", borderRadius: "2px" }}>
        {part}
      </mark>
    ) : (
      part
    )
  );
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export default SearchMessages;
