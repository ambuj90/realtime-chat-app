import api from "./api";

const getMessages = async (roomId, page = 1, limit = 50) => {
  const response = await api.get(`/messages/${roomId}?page=${page}&limit=${limit}`);
  return response.data;
};

const sendMessage = async ({ text, roomId }) => {
  const response = await api.post("/messages", { text, roomId });
  return response.data;
};

const editMessage = async (messageId, text) => {
  const response = await api.put(`/messages/${messageId}`, { text });
  return response.data;
};

const deleteMessage = async (messageId) => {
  const response = await api.delete(`/messages/${messageId}`);
  return response.data;
};

const messageService = { getMessages, sendMessage, editMessage, deleteMessage };
export default messageService;
