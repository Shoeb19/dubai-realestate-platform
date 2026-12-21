
import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000",
  headers: {
    "Content-Type": "application/json",
  },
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
