// ============================================================
// components/sidebar/RoomItem.jsx — Single Room in List
// ============================================================

import { formatRelativeTime } from "../../utils/formatDate";

const RoomItem = ({ room, isActive, onClick }) => {
  // ─── Get room initial for avatar ───
  const initial = room.name.charAt(0).toUpperCase();

  // ─── Get last message preview ───
  const lastMsg = room.lastMessage;
  const preview = lastMsg
    ? `${lastMsg.sender?.username || "Someone"}: ${lastMsg.text}`
    : "No messages yet";

  const time = lastMsg ? formatRelativeTime(lastMsg.createdAt) : "";

  // ─── Color based on room name ───
  const colors = ["#4f46e5", "#7c3aed", "#2563eb", "#0891b2", "#059669", "#d97706", "#dc2626"];
  const colorIndex = room.name.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) % colors.length;

  return (
    <div
      className={`room-item ${isActive ? "active" : ""}`}
      onClick={onClick}
    >
      <div className="room-item-avatar" style={{ background: colors[colorIndex] }}>
        {initial}
      </div>
      <div className="room-item-info">
        <div className="room-item-top">
          <span className="room-item-name">{room.name}</span>
          {time && <span className="room-item-time">{time}</span>}
        </div>
        <div className="room-item-preview">{preview}</div>
      </div>
    </div>
  );
};

export default RoomItem;
