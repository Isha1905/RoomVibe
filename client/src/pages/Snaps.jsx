import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { useRoom } from "../context/RoomContext";
import Navbar from "../components/Navbar";
import { SectionHeader, MascotIcon } from "../components/MascotIcon";
import { SnapCard, AddSnapCard } from "../components/SnapCard";
import RoomSong from "../components/RoomSong";
import { compressImage } from "../utils/fileToBase64";
import api from "../api/axios";

function Snaps() {
  const { user, logout } = useAuth();
  // RequireRoom guarantees `room` exists before this page renders. This
  // page only needs room._id/room.name, both already on the context's
  // summary object, so no extra fetch is needed here.
  const { room } = useRoom();
  const fileInputRef = useRef(null);

  const [snaps, setSnaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [pendingImage, setPendingImage] = useState(null); // base64 preview before posting
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [showCaptionModal, setShowCaptionModal] = useState(false);

  useEffect(() => {
    if (room) loadSnaps();
  }, [room]);

  const loadSnaps = async () => {
    setLoading(true);
    setError("");
    try {
      await fetchSnaps(room._id);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load snaps");
    } finally {
      setLoading(false);
    }
  };

  const fetchSnaps = async (roomId) => {
    try {
      const res = await api.get(`/rooms/${roomId}/snaps`);
      setSnaps(res.data.snaps || []);
    } catch (err) {
      console.error("Failed to fetch snaps:", err);
    }
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file");
      return;
    }

    try {
      const compressed = await compressImage(file);
      setPendingImage(compressed);
      setShowCaptionModal(true);
    } catch (err) {
      setError("Couldn't process that image — try a different one");
    } finally {
      e.target.value = ""; // allow re-selecting the same file later
    }
  };

  const handlePostSnap = async () => {
    if (!pendingImage || !room) return;
    setUploading(true);
    setError("");

    try {
      await api.post(`/rooms/${room._id}/snaps`, {
        imageUrl: pendingImage,
        caption: caption.trim(),
      });
      setPendingImage(null);
      setCaption("");
      setShowCaptionModal(false);
      await fetchSnaps(room._id);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to post snap");
    } finally {
      setUploading(false);
    }
  };

  const handleReact = async (snapId, emoji) => {
    try {
      await api.post(`/rooms/${room._id}/snaps/${snapId}/react`, { emoji });
      await fetchSnaps(room._id);
    } catch (err) {
      console.error("Failed to react:", err);
    }
  };

  const handleDeleteSnap = async (snapId) => {
    try {
      await api.delete(`/rooms/${room._id}/snaps/${snapId}`);
      await fetchSnaps(room._id);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to delete snap");
    }
  };

  return (
    <div style={{ backgroundColor: "var(--bg-primary)", minHeight: "100vh" }}>
      <Navbar onLogout={logout} />

      <div className="max-w-6xl mx-auto px-6 py-10">
        <SectionHeader
          title="Room vibe"
          mascot="snap"
          description={room ? `${room.name} · snaps disappear after 24h` : "What's everyone up to?"}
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
        ) : !room ? (
          <div className="text-center py-12">
            <MascotIcon type="team" size="lg" />
            <p className="mt-4" style={{ color: "var(--text-secondary)" }}>
              Join a room first to see and share snaps.
            </p>
          </div>
        ) : (
          <>
            {/* Room song */}
            <div className="mb-8">
              <RoomSong roomId={room._id} currentUserId={user?.id} />
            </div>

            {/* Snap grid */}
            <h3 className="font-display text-base font-medium mb-4" style={{ color: "var(--text-primary)" }}>
              Latest snaps
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-4">
              {snaps.map((snap, idx) => (
                <SnapCard
                  key={snap._id}
                  snap={snap}
                  currentUserId={user?.id}
                  roomId={room?._id}
                  colorIndex={idx}
                  onReact={handleReact}
                  onDelete={handleDeleteSnap}
                />
              ))}
              <AddSnapCard onClick={() => fileInputRef.current?.click()} />
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileSelect}
            />

            {snaps.length === 0 && (
              <p className="text-sm text-center py-6" style={{ color: "var(--text-secondary)" }}>
                No active snaps right now — be the first to share what you're up to.
              </p>
            )}
          </>
        )}
      </div>

      {/* Caption modal — shown after picking an image, before posting */}
      {showCaptionModal && pendingImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-6"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div
            className="w-full max-w-sm rounded-2xl p-5"
            style={{ backgroundColor: "var(--bg-card)" }}
          >
            <img
              src={pendingImage}
              alt="Preview"
              className="w-full h-56 object-cover rounded-xl mb-4"
            />
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Add a caption (optional)"
              maxLength={120}
              className="w-full px-3 py-2.5 rounded-xl text-sm mb-4"
              style={{ border: "1px solid var(--border-color)", backgroundColor: "var(--bg-primary)", color: "var(--text-primary)" }}
            />
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setShowCaptionModal(false);
                  setPendingImage(null);
                  setCaption("");
                }}
                className="flex-1 py-2.5 rounded-xl font-medium text-sm"
                style={{ backgroundColor: "var(--bg-primary)", color: "var(--text-primary)", border: "1px solid var(--border-color)" }}
              >
                Cancel
              </button>
              <button
                onClick={handlePostSnap}
                disabled={uploading}
                className="flex-1 py-2.5 rounded-xl font-medium text-sm text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                style={{ backgroundColor: "var(--accent-deep)" }}
              >
                {uploading ? "Posting…" : "Post snap"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Snaps;
