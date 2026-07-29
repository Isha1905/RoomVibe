const mongoose = require("mongoose");

const choreSchema = new mongoose.Schema(
  {
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ["pending", "done", "missed"],
      default: "pending",
    },
    noteColor: {
      // Cotton Candy palette swatch this sticky note uses, cycled per chore
      type: String,
      enum: ["pink", "lavender", "blue", "peach"],
      default: "pink",
    },
    boardPosition: {
      // Free-form x/y so the corkboard can remember where each note was dragged to
      x: { type: Number, default: 0 },
      y: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Chore", choreSchema);
