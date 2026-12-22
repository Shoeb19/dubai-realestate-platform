
import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000",
  headers: {
    "Content-Type": "application/json",
  },
});

let accessToken: string | null =
  localStorage.getItem("access_token");
export const hasAccessToken = () => {
  return Boolean(accessToken);
};

export const setAccessToken = (token: string) => {
  accessToken = token;

  localStorage.setItem("access_token", token);
};
export const clearAccessToken = () => {
  accessToken = null;

  localStorage.removeItem("access_token");
};

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});
export const loginUser = async (
    email: string,
    password: string
) => {
    const response = await api.post("/api/auth/login", {
        email,
        password,
    });

    return response.data;
};

export default api;
