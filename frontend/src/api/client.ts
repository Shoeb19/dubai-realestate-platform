
import axios, { type InternalAxiosRequestConfig } from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://127.0.0.1:8000",
  headers: {
    "Content-Type": "application/json",
  },
});

// Store both tokens in memory and localStorage
let accessToken: string | null =
  localStorage.getItem("access_token");

let refreshToken: string | null =
  localStorage.getItem("refresh_token");

export const hasAccessToken = () => {
  return Boolean(accessToken);
};

export const getRefreshToken = () => {
  return refreshToken;
};

export const setTokens = (
  access: string,
  refresh: string
) => {
  accessToken = access;
  refreshToken = refresh;

  localStorage.setItem("access_token", access);
  localStorage.setItem("refresh_token", refresh);
};

export const clearAccessToken = () => {
  accessToken = null;
  refreshToken = null;

  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
};

// Attach access token to API requests
api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  return config;
});

// Login API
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

// Get currently logged-in user
export const getCurrentUser = async () => {
  const response = await api.get("/api/auth/me");

  return response.data;
};

// Refresh access token automatically when it expires
let refreshPromise: Promise<string> | null = null;

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest =
      error.config as InternalAxiosRequestConfig & {
        _retry?: boolean;
      };

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes("/api/auth/login") ||
      originalRequest.url?.includes("/api/auth/refresh") ||
      originalRequest.url?.includes("/api/auth/logout")
    ) {
      return Promise.reject(error);
    }

    if (!refreshToken) {
      clearAccessToken();
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = axios
          .post(
            `${api.defaults.baseURL}/api/auth/refresh`,
            { refresh_token: refreshToken }
          )
          .then((response) => {
            const newAccessToken = response.data.access_token;
            const newRefreshToken = response.data.refresh_token;

            setTokens(newAccessToken, newRefreshToken);

            return newAccessToken;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newAccessToken = await refreshPromise;

      originalRequest.headers.Authorization =
        `Bearer ${newAccessToken}`;

      return api(originalRequest);
    } catch (refreshError) {
      clearAccessToken();
      return Promise.reject(refreshError);
    }
  }
);

export default api;
