import { createContext, useContext, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const SocketContext = createContext(null);

const SOCKET_URL = import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:5000";

/**
 * Manages a single socket.io connection for the entire app. The socket
 * is created once the user has a valid token, destroyed on logout, and
 * made available to any component via useSocket().
 *
 * Components that need real-time chat messages or notification updates
 * use this context rather than creating their own connections.
 */
export function SocketProvider({ children }) {
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("roomvibe_token");
    if (!token) return;

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socketRef.current = socket;

    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));
    socket.on("connect_error", (err) => {
      console.warn("Socket connection error:", err.message);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, []);

  // Listen for auth changes (login/logout) and reconnect/disconnect accordingly
  useEffect(() => {
    const handleAuthChange = () => {
      const token = localStorage.getItem("roomvibe_token");
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        setConnected(false);
      }
      if (token) {
        const socket = io(SOCKET_URL, {
          auth: { token },
          transports: ["websocket", "polling"],
        });
        socketRef.current = socket;
        socket.on("connect", () => setConnected(true));
        socket.on("disconnect", () => setConnected(false));
      }
    };

    window.addEventListener("roomvibe_auth_changed", handleAuthChange);
    return () => window.removeEventListener("roomvibe_auth_changed", handleAuthChange);
  }, []);

  // Re-connect with a new token after login, without needing a full page reload.
  const reconnect = () => {
    if (socketRef.current) {
      socketRef.current.disconnect();
    }
    const token = localStorage.getItem("roomvibe_token");
    if (!token) return;

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
    });
    socketRef.current = socket;
    socket.on("connect", () => setConnected(true));
    socket.on("disconnect", () => setConnected(false));
  };

  return (
    <SocketContext.Provider value={{ socket: socketRef.current, connected, reconnect }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}
