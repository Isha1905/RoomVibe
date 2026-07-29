import axios from "axios";

// Base URL for all backend requests. During local dev this points at the
// Express server started with `npm run dev` inside /server.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Attach JWT automatically if present in localStorage.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("roomvibe_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the token is missing/expired/invalid, the backend returns 401 on any
// protected route. Without this, every page would just show a generic
// "failed to load" error and silently strand the user. Instead, clear the
// stale token and bounce to /login so they can sign back in.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("roomvibe_token");
      if (window.location.pathname !== "/login" && window.location.pathname !== "/register") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
