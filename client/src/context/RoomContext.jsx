import { createContext, useContext, useState, useEffect, useCallback } from "react";
import api from "../api/axios";
import { useAuth } from "./AuthContext";

const RoomContext = createContext(null);

/**
 * Holds the current user's room app-wide, so Dashboard/Expenses/Chores/Snaps
 * don't each need to independently fetch + duplicate this lookup. Pages that
 * need a room redirect to /room-select if none is found (see useRequireRoom
 * below).
 */
export function RoomProvider({ children }) {
  const { user } = useAuth();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshRoom = useCallback(async () => {
    if (!user) {
      setRoom(null);
      setLoading(false);
      return;
    }
    try {
      const res = await api.get("/rooms/my-room");
      setRoom(res.data.room || null);
    } catch (err) {
      // 404 here just means "not in a room yet" — not an error state to surface
      setRoom(null);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshRoom();
  }, [refreshRoom]);

  return (
    <RoomContext.Provider value={{ room, loading, refreshRoom }}>
      {children}
    </RoomContext.Provider>
  );
}

export function useRoom() {
  const context = useContext(RoomContext);
  if (!context) {
    throw new Error("useRoom must be used inside a RoomProvider");
  }
  return context;
}
