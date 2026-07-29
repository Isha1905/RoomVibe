import { useState, useEffect } from "react";
import api from "../api/axios";

/**
 * Reusable comment section for Snap and Song pages.
 * Fetches and posts comments via the unified /api/rooms/:roomId/comments
 * endpoint, filtered by refModel (Snap|Song) + refId.
 */
function CommentSection({ roomId, refModel, refId, currentUserId }) {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (roomId && refId) fetchComments();
  }, [roomId, refId]);

  const fetchComments = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/rooms/${roomId}/comments`, {
        params: { refModel, refId },
      });
      setComments(res.data.comments || []);
    } catch (err) {
      console.error("Failed to fetch comments:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSubmitting(true);
    try {
      const res = await api.post(`/rooms/${roomId}/comments`, {
        text: text.trim(),
        refModel,
        refId,
      });
      setComments((prev) => [...prev, res.data.comment]);
      setText("");
    } catch (err) {
      console.error("Failed to post comment:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    try {
      await api.delete(`/rooms/${roomId}/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch (err) {
      console.error("Failed to delete comment:", err);
    }
  };

  const initialsOf = (name = "") =>
    name
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  return (
    <div className="mt-3 pt-3" style={{ borderTop: "1px solid var(--border-color)" }}>
      {loading ? (
        <p className="text-xs py-1" style={{ color: "var(--text-secondary)" }}>Loading comments…</p>
      ) : (
        <div className="space-y-2 mb-2 max-h-40 overflow-y-auto">
          {comments.length === 0 ? (
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              No comments yet — be first!
            </p>
          ) : (
            comments.map((c) => (
              <div key={c._id} className="flex gap-2 items-start">
                <div
                  className="w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-[10px] font-bold"
                  style={{ backgroundColor: "var(--accent-pink)", color: "var(--text-primary)" }}
                >
                  {initialsOf(c.user?.name)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-[11px] font-medium" style={{ color: "var(--text-primary)" }}>
                      {c.user?.name}
                    </span>
                    <span className="text-xs leading-snug" style={{ color: "var(--text-secondary)" }}>
                      {c.text}
                    </span>
                  </div>
                </div>
                {c.user?._id === currentUserId && (
                  <button
                    onClick={() => handleDelete(c._id)}
                    className="text-[10px] shrink-0"
                    style={{ color: "var(--text-secondary)" }}
                    title="Delete comment"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a comment…"
          maxLength={500}
          className="flex-1 px-3 py-1.5 rounded-xl text-xs"
          style={{ border: "1px solid var(--border-color)", backgroundColor: "var(--bg-primary)", color: "var(--text-primary)" }}
        />
        <button
          type="submit"
          disabled={!text.trim() || submitting}
          className="px-3 py-1.5 rounded-xl text-xs font-medium text-white disabled:opacity-50"
          style={{ backgroundColor: "var(--accent-deep)" }}
        >
          {submitting ? "…" : "Post"}
        </button>
      </form>
    </div>
  );
}

export default CommentSection;
