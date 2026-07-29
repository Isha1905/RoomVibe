const mongoose = require("mongoose");

/**
 * An Expense is paid by one user and split among others.
 * `splits` records exactly who owes how much for this specific expense —
 * this list is the raw input that later feeds the debt-simplification
 * algorithm (Step 4 of the project).
 */
const expenseSchema = new mongoose.Schema(
  {
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    paidBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    splits: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        amountOwed: { type: Number, required: true },
      },
    ],
    category: {
      type: String,
      enum: ["rent", "electricity", "groceries", "cleaning", "wifi", "other"],
      default: "other",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Expense", expenseSchema);
