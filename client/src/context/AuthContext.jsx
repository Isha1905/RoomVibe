import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

/**
 * Wraps the whole app. Holds the current user + token, persists the token
 * to localStorage (so a page refresh doesn't log you out), and exposes
 * register/login/logout functions that call our /api/auth routes.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On first load, if a token exists in localStorage, ask the backend
  // who it belongs to (GET /api/auth/me) so a refresh keeps you logged in.
  useEffect(() => {
    const token = localStorage.getItem("roomvibe_token");
    if (!token) {
      setLoading(false);
      return;
    }

    api
      .get("/auth/me")
      .then((res) => setUser(res.data.user))
      .catch(() => {
        // token invalid/expired — clear it so we don't keep retrying
        localStorage.removeItem("roomvibe_token");
      })
      .finally(() => setLoading(false));
  }, []);

  const register = async (name, email, password) => {
    const res = await api.post("/auth/register", { name, email, password });
    localStorage.setItem("roomvibe_token", res.data.token);
    setUser(res.data.user);
    window.dispatchEvent(new Event("roomvibe_auth_changed"));
    return res.data.user;
  };

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    localStorage.setItem("roomvibe_token", res.data.token);
    setUser(res.data.user);
    window.dispatchEvent(new Event("roomvibe_auth_changed"));
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem("roomvibe_token");
    setUser(null);
    window.dispatchEvent(new Event("roomvibe_auth_changed"));
  };

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Convenience hook so pages can do: const { user, login } = useAuth();
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
}
