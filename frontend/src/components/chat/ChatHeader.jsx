// ============================================================
// components/chat/ChatHeader.jsx — Room Header + Search Button
// ============================================================

import { useSocket } from "../../hooks/useSocket";

const ChatHeader = ({ room, onSearchToggle }) => {
  const { onlineUsers } = useSocket();

  const onlineMemberCount = room.members
    ? room.members.filter((m) => {
        const memberId = m._id || m;
        return onlineUsers.some((u) => (u.userId || u) === memberId);
      }).length
    : 0;

  return (
    <div className="chat-header">
      <div className="chat-header-info">
        <h3>{room.name}</h3>
        <div className="chat-header-status">
          <span className="online-dot"></span>
          {onlineMemberCount} online · {room.members?.length || 0} members
        </div>
      </div>

      {/* Search button */}
      <button
        onClick={onSearchToggle}
        title="Search messages"
        style={{
          width: 36, height: 36, borderRadius: "var(--radius-sm)",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "var(--text-secondary)", fontSize: "1.1rem",
          transition: "all 150ms ease",
        }}
      >
        🔍
      </button>
    </div>
  );
};

export default ChatHeader;
