import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useRoom } from "../context/RoomContext";
import Navbar from "../components/Navbar";
import StickyNote from "../components/StickyNote";
import api from "../api/axios";

function Chores() {
  const { logout } = useAuth();
  const { room } = useRoom();

  const [members, setMembers] = useState([]);
  const [chores, setChores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (room) loadChoresAndMembers();
  }, [room]);

  const loadChoresAndMembers = async () => {
    setLoading(true);
    setError("");
    try {
      const [detailsRes, choresRes] = await Promise.all([
        api.get(`/rooms/${room._id}`),
        api.get(`/rooms/${room._id}/chores`),
      ]);
      setMembers(detailsRes.data.room.members);
      setChores(choresRes.data.chores || []);
      if (!assignedTo && detailsRes.data.room.members.length > 0) {
        setAssignedTo(detailsRes.data.room.members[0]._id);
      }
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load chores");
    } finally {
      setLoading(false);
    }
  };

  const fetchChores = async () => {
    try {
      const res = await api.get(`/rooms/${room._id}/chores`);
      setChores(res.data.chores || []);
    } catch (err) {
      console.error("Failed to fetch chores:", err);
    }
  };

  const handleCreateChore = async (e) => {
    e.preventDefault();
    setError("");

    if (!title.trim() || !assignedTo || !dueDate) {
      setError("Title, assignee, and due date are all required");
      return;
    }

    setSubmitting(true);
    try {
      await api.post(`/rooms/${room._id}/chores`, {
        title,
        description,
        assignedTo,
        dueDate,
      });
      setTitle("");
      setDescription("");
      setDueDate("");
      setShowForm(false);
      await fetchChores();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create chore");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePositionChange = async (choreId, position) => {
    // Update locally immediately for a responsive drag feel, persist in background
    setChores((prev) =>
      prev.map((c) => (c._id === choreId ? { ...c, boardPosition: position } : c))
    );
    try {
      await api.patch(`/rooms/${room._id}/chores/${choreId}/position`, position);
    } catch (err) {
      console.error("Failed to save chore position:", err);
    }
  };

  const handleMarkDone = async (choreId) => {
    const chore = chores.find((c) => c._id === choreId);
    if (!chore) return;

    const goingToDone = chore.status !== "done";

    try {
      if (goingToDone) {
        await api.patch(`/rooms/${room._id}/chores/${choreId}/done`);
      } else {
        // Toggling back to pending uses the general update endpoint,
        // since markChoreDone only supports the one-directional complete action
        await api.patch(`/rooms/${room._id}/chores/${choreId}`, {
          title: chore.title,
          description: chore.description,
          assignedTo: chore.assignedTo?._id || chore.assignedTo,
          dueDate: chore.dueDate,
          status: "pending",
        });
      }
      await fetchChores();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update chore");
    }
  };

  const pendingCount = chores.filter((c) => c.status !== "done").length;

  return (
    <div style={{ backgroundColor: "var(--bg-primary)", minHeight: "100vh" }}>
      <Navbar onLogout={logout} />

      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <div>
            <h1 className="font-display text-2xl font-medium" style={{ color: "var(--text-primary)" }}>
              Chores corkboard 📌
            </h1>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              {pendingCount} pending · drag notes around, tap the circle to mark done
            </p>
          </div>
          <button
            onClick={() => setShowForm((s) => !s)}
            className="text-sm font-medium px-4 py-2 rounded-full transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--accent-deep)", color: "white" }}
          >
            {showForm ? "Cancel" : "+ New chore"}
          </button>
        </div>

        {error && (
          <div
            className="p-4 rounded-xl mb-6 text-sm font-medium"
            style={{ backgroundColor: "var(--error-bg)", color: "var(--error-text)" }}
          >
            {error}
          </div>
        )}

        {showForm && (
          <form
            onSubmit={handleCreateChore}
            className="p-5 rounded-2xl mb-6 space-y-4"
            style={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border-color)" }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-primary)" }}>
                  Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Take out trash"
                  className="w-full px-3 py-2.5 rounded-xl text-sm"
                  style={{ border: "1px solid var(--border-color)", backgroundColor: "var(--bg-primary)", color: "var(--text-primary)" }}
                />
              </div>
              <div>
                <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-primary)" }}>
                  Due date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl text-sm"
                  style={{ border: "1px solid var(--border-color)", backgroundColor: "var(--bg-primary)", color: "var(--text-primary)" }}
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-primary)" }}>
                Description (optional)
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Bins go out Tuesday & Friday nights"
                className="w-full px-3 py-2.5 rounded-xl text-sm"
                style={{ border: "1px solid var(--border-color)", backgroundColor: "var(--bg-primary)", color: "var(--text-primary)" }}
              />
            </div>

            <div>
              <label className="text-xs font-medium mb-2 block" style={{ color: "var(--text-primary)" }}>
                Assign to
              </label>
              <div className="flex flex-wrap gap-2">
                {members.map((m) => (
                  <button
                    type="button"
                    key={m._id}
                    onClick={() => setAssignedTo(m._id)}
                    className="px-3 py-1.5 rounded-full text-xs font-medium transition-opacity"
                    style={{
                      backgroundColor: assignedTo === m._id ? "var(--color-candy-lavender-deep)" : "var(--bg-primary)",
                      color: assignedTo === m._id ? "white" : "var(--text-primary)",
                      border: "1px solid var(--border-color)",
                    }}
                  >
                    {m.name}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: "var(--accent-deep)" }}
            >
              {submitting ? "Creating…" : "Create chore"}
            </button>
          </form>
        )}

        {loading ? (
          <p style={{ color: "var(--text-secondary)" }}>Loading…</p>
        ) : (
          <div
            className="relative w-full rounded-3xl overflow-hidden"
            style={{
              height: "560px",
              backgroundColor: "var(--bg-secondary)",
              backgroundImage:
                "radial-gradient(circle at 1px 1px, rgba(91,75,102,0.08) 1px, transparent 0)",
              backgroundSize: "18px 18px",
              border: "1px solid var(--border-color)",
            }}
          >
            {chores.length === 0 && (
              <p
                className="absolute inset-0 flex items-center justify-center text-sm"
                style={{ color: "var(--text-secondary)" }}
              >
                No chores yet — add one above.
              </p>
            )}
            {chores.map((chore) => (
              <StickyNote
                key={chore._id}
                chore={chore}
                onPositionChange={handlePositionChange}
                onMarkDone={handleMarkDone}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Chores;
