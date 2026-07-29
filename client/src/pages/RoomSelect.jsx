import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useRoom } from "../context/RoomContext";
import Navbar from "../components/Navbar";
import { SectionHeader, MascotIcon } from "../components/MascotIcon";
import api from "../api/axios";

function RoomSelect() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  // Use the shared room context instead of local state — critical here
  // specifically, because after create/join we call refreshRoom() so
  // every other page (which also reads this same context via RequireRoom)
  // immediately sees the new room too. Without this, RequireRoom on
  // /dashboard would still see the OLD (null) room and bounce the user
  // straight back here in a redirect loop.
  const { room, loading, refreshRoom } = useRoom();

  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showJoinForm, setShowJoinForm] = useState(false);
  const [roomName, setRoomName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await api.post("/rooms", { name: roomName });
      await refreshRoom();
      setShowCreateForm(false);
      setRoomName("");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create room");
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoinRoom = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await api.post("/rooms/join", { inviteCode });
      await refreshRoom();
      setShowJoinForm(false);
      setInviteCode("");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to join room");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCode = () => {
    if (!room?.inviteCode) return;
    navigator.clipboard.writeText(room.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ backgroundColor: "var(--bg-primary)", minHeight: "100vh" }}>
      <Navbar onLogout={logout} />

      <div className="max-w-4xl mx-auto px-6 py-12">
        <SectionHeader
          title={`Welcome, ${user?.name || "User"}!`}
          mascot="team"
          description={room ? "Your room" : "Create or join a room to get started"}
        />

        {error && (
          <div
            className="p-4 rounded-xl mb-6 text-sm font-medium"
            style={{ backgroundColor: "var(--error-bg)", color: "var(--error-text)" }}
          >
            {error}
          </div>
        )}

        {loading ? (
          <p style={{ color: "var(--text-secondary)" }}>Loading…</p>
        ) : room ? (
          <div
            className="p-6 rounded-2xl mb-8"
            style={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border-color)" }}
          >
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h3 className="font-display text-xl font-medium" style={{ color: "var(--text-primary)" }}>
                  {room.name}
                </h3>
                <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
                  {room.members?.length || 0} member{room.members?.length === 1 ? "" : "s"}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div
                  className="px-4 py-2 rounded-xl text-center"
                  style={{ backgroundColor: "var(--color-candy-lilac)" }}
                >
                  <p className="text-[10px] uppercase tracking-wide" style={{ color: "var(--color-candy-text)", opacity: 0.7 }}>
                    Invite code
                  </p>
                  <p className="font-mono text-lg font-medium" style={{ color: "var(--color-candy-text)" }}>
                    {room.inviteCode}
                  </p>
                </div>
                <button
                  onClick={handleCopyCode}
                  className="px-3 py-2 rounded-xl text-sm font-medium transition-opacity hover:opacity-85"
                  style={{ backgroundColor: "var(--accent-pink)", color: "var(--color-candy-text)" }}
                >
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>

            <button
              onClick={() => navigate("/dashboard")}
              className="mt-5 w-full py-2.5 rounded-xl font-medium text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: "var(--accent-deep)" }}
            >
              Enter Room →
            </button>
          </div>
        ) : (
          <div className="text-center py-10 mb-4">
            <MascotIcon type="team" size="lg" />
            <p className="mt-4" style={{ color: "var(--text-secondary)" }}>
              You're not in any room yet
            </p>
          </div>
        )}

        {/* Create/Join Options — only need these if the user isn't in a room already */}
        {!room && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Create Room */}
            <div
              className="p-6 rounded-2xl"
              style={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border-color)", borderTop: "4px solid var(--accent-pink)" }}
            >
              <h3 className="font-display text-lg font-medium mb-4 flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
                <MascotIcon type="vibe" size="md" /> Create a room
              </h3>

              {showCreateForm ? (
                <form onSubmit={handleCreateRoom} className="space-y-3">
                  <input
                    type="text"
                    placeholder="Room name (e.g. Sunrise PG - Room 4B)"
                    value={roomName}
                    onChange={(e) => setRoomName(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 rounded-xl text-sm"
                    style={{ border: "1px solid var(--border-color)", backgroundColor: "var(--bg-primary)", color: "var(--text-primary)" }}
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 py-2 rounded-xl font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                      style={{ backgroundColor: "var(--accent-deep)" }}
                    >
                      {submitting ? "Creating…" : "Create"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCreateForm(false)}
                      className="flex-1 py-2 rounded-xl font-medium"
                      style={{ backgroundColor: "var(--bg-primary)", color: "var(--text-primary)", border: "1px solid var(--border-color)" }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="w-full py-2.5 rounded-xl font-medium text-white transition-opacity hover:opacity-90"
                  style={{ backgroundColor: "var(--accent-deep)" }}
                >
                  + New room
                </button>
              )}
            </div>

            {/* Join Room */}
            <div
              className="p-6 rounded-2xl"
              style={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border-color)", borderTop: "4px solid var(--color-candy-lavender-deep)" }}
            >
              <h3 className="font-display text-lg font-medium mb-4 flex items-center gap-2" style={{ color: "var(--text-primary)" }}>
                <MascotIcon type="team" size="md" /> Join with a code
              </h3>

              {showJoinForm ? (
                <form onSubmit={handleJoinRoom} className="space-y-3">
                  <input
                    type="text"
                    placeholder="6-character code"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                    maxLength={6}
                    required
                    className="w-full px-4 py-2.5 rounded-xl text-center font-mono text-lg tracking-widest"
                    style={{ border: "1px solid var(--border-color)", backgroundColor: "var(--bg-primary)", color: "var(--text-primary)" }}
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 py-2 rounded-xl font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                      style={{ backgroundColor: "var(--color-candy-lavender-deep)" }}
                    >
                      {submitting ? "Joining…" : "Join"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowJoinForm(false)}
                      className="flex-1 py-2 rounded-xl font-medium"
                      style={{ backgroundColor: "var(--bg-primary)", color: "var(--text-primary)", border: "1px solid var(--border-color)" }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  onClick={() => setShowJoinForm(true)}
                  className="w-full py-2.5 rounded-xl font-medium text-white transition-opacity hover:opacity-90"
                  style={{ backgroundColor: "var(--color-candy-lavender-deep)" }}
                >
                  Join room
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default RoomSelect;
