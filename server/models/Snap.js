const mongoose = require("mongoose");

/**
 * A Snap is a quick photo update from a roommate, visible only to the room
 * for 24 hours (Insta-story style). We use a MongoDB TTL index on
 * `expiresAt` so MongoDB automatically deletes expired snaps — no manual
 * cleanup job needed.
 */
const snapSchema = new mongoose.Schema(
  {
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    imageUrl: {
      type: String,
      required: true,
    },
    caption: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "",
    },
    privacy: {
      // "room" = visible to all roommates (default, matches Insta-story style).
      // "private" reserved for a future "only me" mode.
      type: String,
      enum: ["room", "private"],
      default: "room",
    },
    reactions: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        emoji: { type: String, enum: ["👍", "😂", "❤️", "🔥"] },
      },
    ],
    expiresAt: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  },
  { timestamps: true }
);

// TTL index: MongoDB automatically removes documents once expiresAt has passed.
snapSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("Snap", snapSchema);
