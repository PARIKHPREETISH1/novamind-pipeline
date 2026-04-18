import axios from "axios";
import toast from "react-hot-toast";

export const apiClient = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
  timeout: 60000, // 60s — generation calls can be slow
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.error ??
      error.message ??
      "An unexpected error occurred";

    toast.error(message);
    return Promise.reject(error);
  }
);
