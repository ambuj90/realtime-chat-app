export const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
export const validatePassword = (password) => password.length >= 6;
export const validateUsername = (username) => username.length >= 3 && username.length <= 30;
export const validateMessage = (text) => text.trim().length > 0 && text.length <= 2000;
export const validateRoomName = (name) => name.trim().length >= 2 && name.length <= 50;
