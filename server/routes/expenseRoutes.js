const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
  createExpense,
  getExpenses,
  updateExpense,
  deleteExpense,
  getSettlements,
  confirmPaid,
  confirmReceived,
} = require("../controllers/expenseController");

const router = express.Router({ mergeParams: true });

// Expenses
router.post("/", protect, createExpense);
router.get("/", protect, getExpenses);
router.patch("/:expenseId", protect, updateExpense);
router.delete("/:expenseId", protect, deleteExpense);

// Settlements
router.get("/settlements/all", protect, getSettlements);
router.post("/settlements/:settlementId/confirm-paid", protect, confirmPaid);
router.post("/settlements/:settlementId/confirm-received", protect, confirmReceived);

module.exports = router;
