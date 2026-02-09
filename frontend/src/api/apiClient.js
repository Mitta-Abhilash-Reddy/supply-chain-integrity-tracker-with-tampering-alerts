import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5050";

export const api = axios.create({
  baseURL: `${baseURL}/api`
});

api.interceptors.request.use((config) => {
  const raw = window.localStorage.getItem("ackermans_auth");
  if (raw) {
    try {
      const { token } = JSON.parse(raw);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // ignore parse errors
    }
  }
  return config;
});

