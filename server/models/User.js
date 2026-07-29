const mongoose = require("mongoose");

/**
 * A User belongs to one Room (a hostel/PG group).
 * trustScore is a derived/cached value recomputed whenever payment or
 * chore history changes — we store it here so the dashboard can read it
 * instantly without recalculating on every request.
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    avatarColor: {
      type: String,
      default: "#D4537E", // pink/purple palette accent, used for avatar initials
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      default: null,
    },
    trustScore: {
      type: Number,
      default: 75, // everyone starts at a neutral-ish score
      min: 0,
      max: 100,
    },
    trustStats: {
      onTimePaymentRate: { type: Number, default: 100 }, // %
      avgPaymentDelayDays: { type: Number, default: 0 },
      choreCompletionRate: { type: Number, default: 100 }, // %
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
