import { useEffect, useState } from 'react';
import CommentSection from './CommentSection';

const SNAP_COLORS = [
  '#FFB3D9', // snap-pink
  '#D8C5E8', // snap-purple
  '#C7E3F0', // snap-blue
  '#FFB8A3', // snap-coral
  '#B8F3E6', // snap-mint
];

const REACTION_EMOJIS = ['👍', '😂', '❤️', '🔥'];

function hoursUntil(isoString) {
  if (!isoString) return 0;
  const diffMs = new Date(isoString).getTime() - Date.now();
  return Math.max(diffMs / (1000 * 60 * 60), 0);
}

export const SnapCard = ({
  snap,
  currentUserId,
  roomId,
  colorIndex = 0,
  onReact,
  onDelete,
}) => {
  const [timeLeft, setTimeLeft] = useState(() => hoursUntil(snap?.expiresAt));
  const [showComments, setShowComments] = useState(false);
  const bgColor = SNAP_COLORS[colorIndex % SNAP_COLORS.length];

  useEffect(() => {
    // Recompute from the real expiresAt every minute, rather than just
    // decrementing a counter — this stays correct even if the tab was
    // backgrounded for a while.
    const interval = setInterval(() => {
      setTimeLeft(hoursUntil(snap?.expiresAt));
    }, 60000);
    return () => clearInterval(interval);
  }, [snap?.expiresAt]);

  const formatTimeLeft = () => {
    if (timeLeft <= 0) return "Expired";
    if (timeLeft < 1) return `${Math.ceil(timeLeft * 60)}m`;
    return `${Math.ceil(timeLeft)}h`;
  };

  const username = snap?.user?.name || "Someone";
  const userInitials = username
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const isOwner = snap?.user?._id === currentUserId;

  // Group reactions by emoji so we can show a count per emoji, Instagram-style
  const reactionCounts = REACTION_EMOJIS.reduce((acc, emoji) => {
    const count = (snap?.reactions || []).filter((r) => r.emoji === emoji).length;
    if (count > 0) acc[emoji] = count;
    return acc;
  }, {});

  const myReactions = new Set(
    (snap?.reactions || [])
      .filter((r) => r.user?._id === currentUserId || r.user === currentUserId)
      .map((r) => r.emoji)
  );

  return (
    <div className="w-full max-w-xs">
      {/* The card itself */}
      <div
        className="relative rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow w-full h-80 group"
        style={{ backgroundColor: bgColor, borderRadius: showComments ? "16px 16px 0 0" : "16px" }}
      >
      {snap?.imageUrl ? (
        <img
          src={snap.imageUrl}
          alt={snap.caption || "Snap"}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center opacity-30">
          <span className="text-6xl">📸</span>
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

      <div className="absolute top-3 left-3 flex items-center gap-2 z-10">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg"
          style={{ backgroundColor: `var(--accent-pink)` }}
        >
          {userInitials}
        </div>
      </div>

      <div className="absolute top-3 right-3 flex items-center gap-2 z-10">
        {isOwner && onDelete && (
          <button
            onClick={() => onDelete(snap._id)}
            className="bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-full"
            title="Delete this snap"
          >
            ✕
          </button>
        )}
        <span className="bg-black/60 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1 rounded-full">
          {formatTimeLeft()}
        </span>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-4 z-10">
        <p className="text-white text-xs mb-1">{username}</p>
        {snap?.caption && (
          <p className="text-white/90 text-sm font-medium line-clamp-2 mb-2">
            {snap.caption}
          </p>
        )}

        {/* Reaction picker + comment button */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {REACTION_EMOJIS.map((emoji) => {
            const count = reactionCounts[emoji];
            const reacted = myReactions.has(emoji);
            return (
              <button
                key={emoji}
                onClick={() => onReact && onReact(snap._id, emoji)}
                className="text-xs px-2 py-1 rounded-full flex items-center gap-1 transition-transform hover:scale-110"
                style={{
                  backgroundColor: reacted ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.25)",
                }}
              >
                <span>{emoji}</span>
                {count > 0 && <span className="text-[10px] font-medium" style={{ color: "#5B4B66" }}>{count}</span>}
              </button>
            );
          })}
          {roomId && (
            <button
              onClick={() => setShowComments((s) => !s)}
              className="text-xs px-2 py-1 rounded-full transition-transform hover:scale-110"
              style={{ backgroundColor: showComments ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.25)", color: "#5B4B66" }}
            >
              💬
            </button>
          )}
        </div>
      </div>
    </div>

    {/* Comment section — expands below the card when toggled */}
    {showComments && roomId && (
      <div
        className="rounded-b-2xl px-4 pb-4"
        style={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border-color)", borderTop: "none" }}
      >
        <CommentSection
          roomId={roomId}
          refModel="Snap"
          refId={snap._id}
          currentUserId={currentUserId}
        />
      </div>
    )}
  </div>
  );
};

/* Empty snap card for "Add yours" */
export const AddSnapCard = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="w-full max-w-xs h-80 rounded-2xl border-2 border-dashed flex items-center justify-center hover:bg-opacity-80 transition-all"
      style={{
        borderColor: `var(--accent-pink)`,
        backgroundColor: 'var(--bg-secondary)',
      }}
    >
      <div className="flex flex-col items-center gap-3">
        <span className="text-5xl">➕</span>
        <p className="text-center font-semibold" style={{ color: `var(--accent-pink)` }}>
          Add your snap
        </p>
        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Share what you're up to!</p>
      </div>
    </button>
  );
};

export default SnapCard;
