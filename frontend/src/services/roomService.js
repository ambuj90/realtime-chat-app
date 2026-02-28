import api from "./api";

const getRooms = async () => {
  const response = await api.get("/rooms");
  return response.data;
};

// NEW: Fetch ALL rooms (for browse & join)
const getAllRooms = async () => {
  const response = await api.get("/rooms/all");
  return response.data;
};

const getRoom = async (roomId) => {
  const response = await api.get(`/rooms/${roomId}`);
  return response.data;
};

const createRoom = async ({ name, type }) => {
  const response = await api.post("/rooms", { name, type });
  return response.data;
};

const joinRoom = async (roomId) => {
  const response = await api.post(`/rooms/${roomId}/join`);
  return response.data;
};

const leaveRoom = async (roomId) => {
  const response = await api.post(`/rooms/${roomId}/leave`);
  return response.data;
};

const roomService = { getRooms, getAllRooms, getRoom, createRoom, joinRoom, leaveRoom };
export default roomService;
