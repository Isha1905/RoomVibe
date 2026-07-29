const mongoose = require("mongoose");

/**
 * A Notification targets one specific user (not the whole room). It's
 * created server-side whenever a relevant event happens — new expense,
 * chore assigned, snap reacted, song liked, new chat message. The
 * frontend polls this or receives it via socket and shows an unread
 * count on the bell icon in the Navbar.
 */
const notificationSchema = new mongoose.Schema(
  {
    user: {
      // The person who should see this notification
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: true,
    },
    type: {
      type: String,
      enum: [
        "expense_added",
        "expense_updated",
        "chore_assigned",
        "snap_reaction",
        "snap_comment",
        "song_liked",
        "song_comment",
        "chat_message",
        "settlement_confirmed",
      ],
      required: true,
    },
    text: {
      // Human-readable summary: "Aanya added an expense: Electricity ₹1,250"
      type: String,
      required: true,
    },
    read: {
      type: Boolean,
      default: false,
    },
    // Optional reference to the item this notification is about, so the
    // frontend can deep-link ("tap to view the expense")
    refId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    refModel: {
      type: String,
      enum: ["Expense", "Chore", "Snap", "Message", "Settlement", null],
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);
