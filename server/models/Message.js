const mongoose = require("mongoose");

/**
 * A Message belongs to one Room. The `type` field distinguishes plain
 * chat messages from system events ("Aanya added an expense") so the
 * frontend can render them differently in the same stream.
 */
const messageSchema = new mongoose.Schema(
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
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    type: {
      type: String,
      enum: ["chat", "system"],
      default: "chat",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Message", messageSchema);
