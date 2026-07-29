const mongoose = require("mongoose");

/**
 * A Comment can be attached to either a Snap or the room's current Song.
 * Using a single polymorphic model (refModel + refId) keeps the schema
 * simple and the endpoints consistent — the same create/list/delete
 * routes work for both.
 */
const commentSchema = new mongoose.Schema(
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
      maxlength: 500,
    },
    refModel: {
      type: String,
      enum: ["Snap", "Song"],
      required: true,
    },
    refId: {
      // For Snap: the Snap's _id. For Song: the Room's _id (since the
      // song lives on the Room document, not as its own document).
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Comment", commentSchema);
