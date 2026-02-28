export const API_URL = process.env.REACT_APP_API_URL || "http://localhost:4000/api";
export const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || "http://localhost:4000";
export const MESSAGES_PER_PAGE = 50;
export const MAX_MESSAGE_LENGTH = 2000;

export const SOCKET_EVENTS = {
  SEND_MESSAGE: "send-message",
  NEW_MESSAGE: "new-message",
  EDIT_MESSAGE: "edit-message",
  MESSAGE_EDITED: "message-edited",
  DELETE_MESSAGE: "delete-message",
  MESSAGE_DELETED: "message-deleted",
  JOIN_ROOM: "join-room",
  LEAVE_ROOM: "leave-room",
  TYPING_START: "typing-start",
  TYPING_STOP: "typing-stop",
  USERS_ONLINE: "users-online",
};
