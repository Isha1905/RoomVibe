import Draggable from "react-draggable";
import { useRef } from "react";

// Maps the backend's noteColor enum to actual Cotton Candy swatch + a
// slightly deeper border tone so each note reads clearly against the board.
const COLOR_MAP = {
  pink: { bg: "var(--color-sticky-pink)", border: "#F0A8D2" },
  lavender: { bg: "var(--color-sticky-lavender)", border: "#C792DE" },
  blue: { bg: "var(--color-sticky-blue)", border: "#8FB8D9" },
  peach: { bg: "var(--color-sticky-peach)", border: "#E8B488" },
};

// Small per-chore rotation so the board doesn't look like a rigid grid —
// derived from the chore's id so it's stable across re-renders (not random
// on every paint, which would make notes visibly snap/jitter).
function rotationForId(id) {
  const hash = String(id)
    .split("")
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const options = [-4, -2, -1, 1, 2, 4];
  return options[hash % options.length];
}

/**
 * A single sticky note representing one chore.
 *
 * Two modes:
 * - draggable=true (default): absolutely positioned, meant to live inside
 *   a relatively-positioned corkboard container (see Chores.jsx). Calls
 *   onPositionChange(choreId, {x, y}) when dragging stops.
 * - draggable=false: renders as a normal static block element, for use in
 *   grids/showcases where free positioning isn't wanted.
 *
 * Calls onMarkDone(choreId) when the "done" checkbox is clicked, in either mode.
 */
function StickyNote({ chore, onPositionChange, onMarkDone, draggable = true }) {
  const nodeRef = useRef(null);
  const colors = COLOR_MAP[chore.noteColor] || COLOR_MAP.pink;
  const rotation = rotationForId(chore._id);
  const isDone = chore.status === "done";
  const isOverdue =
    !isDone && chore.dueDate && new Date(chore.dueDate) < new Date();

  const handleStop = (e, data) => {
    if (onPositionChange) {
      onPositionChange(chore._id, { x: data.x, y: data.y });
    }
  };

  const noteBody = (
    <div
      ref={draggable ? nodeRef : undefined}
      className={`sticky-note ${draggable ? "absolute" : "relative"} w-44 p-3.5 select-none ${
        draggable ? "cursor-grab active:cursor-grabbing" : ""
      }`}
      style={{
        backgroundColor: colors.bg,
        borderBottom: `3px solid ${colors.border}`,
        transform: `rotate(${rotation}deg)`,
        opacity: isDone ? 0.6 : 1,
      }}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <h4
          className="font-display text-sm font-medium leading-snug"
          style={{ color: "var(--color-candy-text)" }}
        >
          {chore.title}
        </h4>
        <button
          onClick={() => onMarkDone && onMarkDone(chore._id)}
          title={isDone ? "Completed" : "Mark as done"}
          className="shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px]"
          style={{
            borderColor: colors.border,
            backgroundColor: isDone ? colors.border : "transparent",
            color: isDone ? "white" : "transparent",
          }}
        >
          ✓
        </button>
      </div>

      {chore.description && (
        <p
          className="text-xs leading-snug mb-2 line-clamp-2"
          style={{ color: "var(--color-candy-text)", opacity: 0.85 }}
        >
          {chore.description}
        </p>
      )}

      <div className="flex items-center justify-between text-[11px] mt-2">
        <span style={{ color: "var(--color-candy-text)", opacity: 0.75 }}>
          {chore.assignedTo?.name || "Unassigned"}
        </span>
        {chore.dueDate && (
          <span
            className={isOverdue ? "font-medium" : ""}
            style={{ color: isOverdue ? "#D9534F" : "var(--color-candy-text)", opacity: isOverdue ? 1 : 0.75 }}
          >
            {new Date(chore.dueDate).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })}
          </span>
        )}
      </div>
    </div>
  );

  if (!draggable) {
    return noteBody;
  }

  return (
    <Draggable
      nodeRef={nodeRef}
      defaultPosition={{ x: chore.boardPosition?.x || 0, y: chore.boardPosition?.y || 0 }}
      onStop={handleStop}
      bounds="parent"
    >
      {noteBody}
    </Draggable>
  );
}

export default StickyNote;
