import { Navigate } from "react-router-dom";
import { useRoom } from "../context/RoomContext";

/**
 * Wraps pages that need an active room (Expenses, Chores, Snaps). If the
 * user isn't in a room yet, sends them to /room-select instead of showing
 * a page with no data to operate on.
 */
function RequireRoom({ children }) {
  const { room, loading } = useRoom();

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: "var(--bg-primary)" }}
      >
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Loading…</p>
      </div>
    );
  }

  if (!room) {
    return <Navigate to="/room-select" replace />;
  }

  return children;
}

export default RequireRoom;
