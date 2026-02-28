// ============================================================
// components/sidebar/Sidebar.jsx — Room List + Browse & Join
// ============================================================

import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useSocket } from "../../hooks/useSocket";
import { useRooms } from "../../hooks/useRooms";
import RoomItem from "./RoomItem";
import Avatar from "../common/Avatar";
import Modal from "../common/Modal";
import roomService from "../../services/roomService";
import "../../styles/sidebar.css";

const Sidebar = () => {
  const { user, logout } = useAuth();
  const { isConnected } = useSocket();
  const { rooms, activeRoom, selectRoom, createRoom, joinRoom } = useRooms();

  const [search, setSearch] = useState("");

  // ─── Create Room Modal ───
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRoomName, setNewRoomName] = useState("");
  const [creating, setCreating] = useState(false);

  // ─── Browse Rooms Modal ───
  const [showBrowseModal, setShowBrowseModal] = useState(false);
  const [allRooms, setAllRooms] = useState([]);
  const [loadingBrowse, setLoadingBrowse] = useState(false);
  const [joiningRoomId, setJoiningRoomId] = useState(null);

  // ─── Filter rooms by search ───
  const filteredRooms = rooms.filter((room) =>
    room.name.toLowerCase().includes(search.toLowerCase())
  );

  // ─── Create room handler ───
  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;

    setCreating(true);
    try {
      const room = await createRoom(newRoomName.trim());
      selectRoom(room);
      setNewRoomName("");
      setShowCreateModal(false);
    } catch (error) {
      console.error("Failed to create room:", error);
    } finally {
      setCreating(false);
    }
  };

  // ─── Browse rooms handler ───
  const handleOpenBrowse = async () => {
    setShowBrowseModal(true);
    setLoadingBrowse(true);
    try {
      const data = await roomService.getAllRooms();
      setAllRooms(data.data || []);
    } catch (error) {
      console.error("Failed to fetch all rooms:", error);
    } finally {
      setLoadingBrowse(false);
    }
  };

  // ─── Join room handler ───
  const handleJoinRoom = async (roomId) => {
    setJoiningRoomId(roomId);
    try {
      await joinRoom(roomId);
      setShowBrowseModal(false);
      // Find the room we just joined and select it
      const joinedRoom = allRooms.find((r) => r._id === roomId);
      if (joinedRoom) selectRoom(joinedRoom);
    } catch (error) {
      console.error("Failed to join room:", error);
    } finally {
      setJoiningRoomId(null);
    }
  };

  // ─── Check if user is already a member of a room ───
  const isMember = (room) => {
    const userId = user?.id || user?._id;
    return room.members?.some((m) => {
      const memberId = m._id || m;
      return memberId === userId;
    });
  };

  return (
    <div className="sidebar">
      {/* ─── Header ─── */}
      <div className="sidebar-header">
        <h2>💬 Chats</h2>
        <div className="sidebar-header-actions">
          <button
            className="icon-btn"
            onClick={handleOpenBrowse}
            title="Browse & join rooms"
          >
            🔍
          </button>
          <button
            className="icon-btn"
            onClick={() => setShowCreateModal(true)}
            title="Create new room"
          >
            ✚
          </button>
        </div>
      </div>

      {/* ─── Search ─── */}
      <div className="sidebar-search">
        <input
          type="text"
          placeholder="Search rooms..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* ─── Room List ─── */}
      <div className="room-list">
        {filteredRooms.length > 0 ? (
          filteredRooms.map((room) => (
            <RoomItem
              key={room._id}
              room={room}
              isActive={activeRoom?._id === room._id}
              onClick={() => selectRoom(room)}
            />
          ))
        ) : (
          <div className="room-list-empty">
            {search ? "No rooms found" : "No rooms yet. Create one!"}
          </div>
        )}
      </div>

      {/* ─── Footer (User Info) ─── */}
      <div className="sidebar-footer">
        <Avatar username={user?.username || ""} size={36} status={isConnected ? "online" : "offline"} />
        <div className="sidebar-footer-info">
          <div className="sidebar-footer-name">{user?.username}</div>
          <div className="sidebar-footer-status">
            {isConnected ? "● Online" : "○ Offline"}
          </div>
        </div>
        <button className="logout-btn" onClick={logout} title="Logout">
          ⏻
        </button>
      </div>

      {/* ─── Create Room Modal ─── */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Room"
      >
        <form className="create-room-form" onSubmit={handleCreateRoom}>
          <div className="form-group">
            <label htmlFor="roomName">Room Name</label>
            <input
              type="text"
              id="roomName"
              value={newRoomName}
              onChange={(e) => setNewRoomName(e.target.value)}
              placeholder="Enter room name"
              autoFocus
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={creating || !newRoomName.trim()}>
            {creating ? "Creating..." : "Create Room"}
          </button>
        </form>
      </Modal>

      {/* ─── Browse & Join Rooms Modal ─── */}
      <Modal
        isOpen={showBrowseModal}
        onClose={() => setShowBrowseModal(false)}
        title="Browse & Join Rooms"
      >
        {loadingBrowse ? (
          <p style={{ textAlign: "center", color: "var(--text-secondary)", padding: "1rem" }}>
            Loading rooms...
          </p>
        ) : allRooms.length === 0 ? (
          <p style={{ textAlign: "center", color: "var(--text-secondary)", padding: "1rem" }}>
            No rooms available. Create one first!
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {allRooms.map((room) => {
              const alreadyJoined = isMember(room);
              return (
                <div
                  key={room._id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0.75rem",
                    background: "var(--bg-secondary)",
                    borderRadius: "var(--radius-md)",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: "0.875rem" }}>{room.name}</div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                      {room.members?.length || 0} member{(room.members?.length || 0) !== 1 ? "s" : ""}
                    </div>
                  </div>
                  {alreadyJoined ? (
                    <span style={{
                      fontSize: "0.75rem",
                      color: "var(--success)",
                      fontWeight: 500,
                      padding: "0.25rem 0.75rem",
                      background: "#f0fdf4",
                      borderRadius: "var(--radius-full)",
                    }}>
                      ✓ Joined
                    </span>
                  ) : (
                    <button
                      onClick={() => handleJoinRoom(room._id)}
                      disabled={joiningRoomId === room._id}
                      style={{
                        fontSize: "0.75rem",
                        fontWeight: 500,
                        color: "white",
                        background: "var(--primary)",
                        padding: "0.25rem 0.75rem",
                        borderRadius: "var(--radius-full)",
                        cursor: "pointer",
                        border: "none",
                      }}
                    >
                      {joiningRoomId === room._id ? "Joining..." : "Join"}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Sidebar;
