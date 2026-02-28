import api from "./api";

const register = async ({ username, email, password }) => {
  const response = await api.post("/auth/register", { username, email, password });
  if (response.data.token) {
    localStorage.setItem("token", response.data.token);
    localStorage.setItem("user", JSON.stringify(response.data.user));
  }
  return response.data;
};

const login = async ({ email, password }) => {
  const response = await api.post("/auth/login", { email, password });
  if (response.data.token) {
    localStorage.setItem("token", response.data.token);
    localStorage.setItem("user", JSON.stringify(response.data.user));
  }
  return response.data;
};

const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

const getMe = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};

const getToken = () => localStorage.getItem("token");

const getStoredUser = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};

const authService = { register, login, logout, getMe, getToken, getStoredUser };
export default authService;
