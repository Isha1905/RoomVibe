const Expense = require("../models/Expense");
const Settlement = require("../models/Settlement");
const Room = require("../models/Room");
const User = require("../models/User");
const { simplifyDebts } = require("../algorithms/debtSimplifier");
const { createNotifications } = require("../utils/notificationHelper");

// Create expense
exports.createExpense = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { description, amount, category, splitAmong } = req.body;
    const userId = req.user.id;

    if (!description || !amount || !splitAmong || splitAmong.length === 0) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const expense = new Expense({
      room: roomId,
      paidBy: userId,
      description,
      amount,
      category: category || "other",
      splits: splitAmong.map((id) => ({
        user: id,
        amountOwed: amount / splitAmong.length,
      })),
    });

    await expense.save();
    await expense.populate("paidBy", "-password");
    await expense.populate("splits.user", "-password");

    await regenerateSettlements(roomId);

    // Notify all members who are in the split
    const io = req.app.get("io");
    await createNotifications({
      type: "expense_added",
      text: `${expense.paidBy.name} added an expense: ${description} ₹${Number(amount).toFixed(0)}`,
      roomId,
      actorId: userId,
      recipientIds: splitAmong,
      refId: expense._id,
      refModel: "Expense",
      io,
    });

    res.status(201).json({ success: true, expense });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get room expenses
exports.getExpenses = async (req, res) => {
  try {
    const { roomId } = req.params;

    const expenses = await Expense.find({ room: roomId })
      .populate("paidBy", "-password")
      .populate("splits.user", "-password")
      .sort({ createdAt: -1 });

    res.json({ success: true, expenses });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update expense — any roommate may edit any expense (trust-based, per
// product decision), but ONLY while no settlement tied to it has been
// fully paid. Once money has actually moved, the historical record is
// locked so the figures behind a completed payment can't be changed
// after the fact.
exports.updateExpense = async (req, res) => {
  try {
    const { expenseId } = req.params;
    const { description, amount, category, splitAmong } = req.body;

    const expense = await Expense.findById(expenseId);
    if (!expense) {
      return res.status(404).json({ error: "Expense not found" });
    }

    const lockCheck = await isExpenseLocked(expense);
    if (lockCheck) {
      return res.status(409).json({
        error: "This expense can't be edited — a related settlement has already been paid and confirmed.",
      });
    }

    if (!description || !amount || !splitAmong || splitAmong.length === 0) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    expense.description = description;
    expense.amount = amount;
    expense.category = category || expense.category;
    expense.splits = splitAmong.map((id) => ({
      user: id,
      amountOwed: amount / splitAmong.length,
    }));

    await expense.save();
    await expense.populate("paidBy", "-password");
    await expense.populate("splits.user", "-password");

    await regenerateSettlements(expense.room);

    res.json({ success: true, expense });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete expense — same lock rule as edit
exports.deleteExpense = async (req, res) => {
  try {
    const { expenseId } = req.params;

    const expense = await Expense.findById(expenseId);
    if (!expense) {
      return res.status(404).json({ error: "Expense not found" });
    }

    const lockCheck = await isExpenseLocked(expense);
    if (lockCheck) {
      return res.status(409).json({
        error: "This expense can't be deleted — a related settlement has already been paid and confirmed.",
      });
    }

    const roomId = expense.room;
    await Expense.findByIdAndDelete(expenseId);

    await regenerateSettlements(roomId);

    res.json({ success: true, message: "Expense deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * GET /api/rooms/:roomId/expenses/settlements
 * Returns the current minimized settlement plan plus before/after graph
 * data so the frontend can render the "7 debts -> 3 transactions" style
 * visualization.
 */
exports.getSettlements = async (req, res) => {
  try {
    const { roomId } = req.params;

    const settlements = await Settlement.find({ room: roomId })
      .populate("from", "name avatarColor")
      .populate("to", "name avatarColor")
      .sort({ createdAt: -1 });

    const expenses = await Expense.find({ room: roomId });
    const rawDebts = buildRawDebtList(expenses);
    const { transactions, rawTransactionCount, simplifiedTransactionCount, transactionsSaved } =
      simplifyDebts(rawDebts);

    const allIds = new Set();
    rawDebts.forEach((d) => {
      allIds.add(d.from);
      allIds.add(d.to);
    });
    transactions.forEach((t) => {
      allIds.add(t.from);
      allIds.add(t.to);
    });

    const users = await User.find({ _id: { $in: [...allIds] } }).select("name");
    const idToName = {};
    users.forEach((u) => {
      idToName[u._id.toString()] = u.name;
    });

    const withNames = (list) =>
      list.map((d) => ({
        ...d,
        from: idToName[d.from] || "Unknown",
        to: idToName[d.to] || "Unknown",
        fromId: d.from,
        toId: d.to,
      }));

    res.json({
      success: true,
      settlements,
      graphData: {
        rawDebts: withNames(rawDebts),
        simplifiedDebts: withNames(transactions),
        rawTransactionCount,
        simplifiedTransactionCount,
        transactionsSaved,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * POST /api/rooms/:roomId/expenses/settlements/:settlementId/confirm-paid
 * Called by the PAYER (the "from" user) — marks their side of the
 * acknowledgement. Does not finalize the settlement; the receiver still
 * needs to confirm.
 */
exports.confirmPaid = async (req, res) => {
  try {
    const { settlementId } = req.params;
    const userId = req.user.id;

    const settlement = await Settlement.findById(settlementId);
    if (!settlement) {
      return res.status(404).json({ error: "Settlement not found" });
    }
    if (settlement.from.toString() !== userId) {
      return res.status(403).json({ error: "Only the person who owes this payment can mark it as paid" });
    }
    if (settlement.status === "paid") {
      return res.status(409).json({ error: "This settlement is already fully confirmed" });
    }

    settlement.payerConfirmedAt = new Date();
    settlement.status = settlement.receiverConfirmedAt ? "paid" : "awaiting_confirmation";
    if (settlement.receiverConfirmedAt) {
      settlement.paidAt = settlement.receiverConfirmedAt;
    }

    await settlement.save();
    await settlement.populate("from", "name avatarColor");
    await settlement.populate("to", "name avatarColor");

    res.json({ success: true, settlement });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

/**
 * POST /api/rooms/:roomId/expenses/settlements/:settlementId/confirm-received
 * Called by the RECEIVER (the "to" user) — completes the two-sided
 * acknowledgement. Only finalizes to "paid" once the payer has also
 * confirmed; paidAt is set to this confirmation time since it's the
 * corroborated completion moment used for the trust score.
 */
exports.confirmReceived = async (req, res) => {
  try {
    const { settlementId } = req.params;
    const userId = req.user.id;

    const settlement = await Settlement.findById(settlementId);
    if (!settlement) {
      return res.status(404).json({ error: "Settlement not found" });
    }
    if (settlement.to.toString() !== userId) {
      return res.status(403).json({ error: "Only the person owed this payment can confirm receiving it" });
    }
    if (settlement.status === "paid") {
      return res.status(409).json({ error: "This settlement is already fully confirmed" });
    }

    settlement.receiverConfirmedAt = new Date();
    settlement.status = settlement.payerConfirmedAt ? "paid" : "awaiting_confirmation";
    if (settlement.payerConfirmedAt) {
      settlement.paidAt = settlement.receiverConfirmedAt;
    }

    await settlement.save();
    await settlement.populate("from", "name avatarColor");
    await settlement.populate("to", "name avatarColor");

    res.json({ success: true, settlement });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ===== INTERNAL HELPERS =====

/**
 * Flattens all expenses in a room into a raw pairwise debt list:
 * one entry per (ower -> payer, amount) pair, ready to feed straight
 * into simplifyDebts(). IDs are stringified Mongo ObjectIds.
 */
function buildRawDebtList(expenses) {
  const debts = [];

  expenses.forEach((expense) => {
    const paidBy = expense.paidBy.toString();

    expense.splits.forEach((split) => {
      const user = split.user.toString();
      if (user !== paidBy && split.amountOwed > 0) {
        debts.push({ from: user, to: paidBy, amount: split.amountOwed });
      }
    });
  });

  return debts;
}

/**
 * An expense is locked from editing/deleting once ANY settlement that
 * could plausibly have been generated from it has been fully paid. We
 * can't trace a settlement back to one specific expense (the algorithm
 * nets multiple expenses together), so the conservative, correct rule
 * is: if the room has ANY paid settlement between the expense's payer
 * and any of its split members (in either direction, since netting can
 * flip who-owes-whom), the expense is locked. This errs toward
 * protecting completed payments over edit flexibility.
 */
async function isExpenseLocked(expense) {
  const paidBy = expense.paidBy.toString();
  const splitUserIds = expense.splits.map((s) => s.user.toString());

  const involvedIds = [paidBy, ...splitUserIds];

  const paidSettlement = await Settlement.findOne({
    room: expense.room,
    status: "paid",
    $or: [
      { from: { $in: involvedIds }, to: { $in: involvedIds } },
    ],
  });

  return Boolean(paidSettlement);
}

/**
 * Recomputes the minimized settlement plan for a room and persists it
 * as Settlement documents. Called after any expense create/update/delete.
 *
 * Paid settlements are never touched — they represent money that has
 * actually moved and are excluded from regeneration entirely. Only
 * pending/awaiting_confirmation settlements are replaced, and even then
 * we try to preserve an in-progress one-sided confirmation (e.g. payer
 * already marked "I paid" but receiver hasn't confirmed yet) if the
 * exact same from/to pair still exists in the new plan at the same
 * amount — editing an unrelated expense shouldn't wipe out someone's
 * in-flight confirmation on a different, untouched debt.
 */
async function regenerateSettlements(roomId) {
  const paidSettlements = await Settlement.find({ room: roomId, status: "paid" });
  const inProgressSettlements = await Settlement.find({
    room: roomId,
    status: "awaiting_confirmation",
  });

  await Settlement.deleteMany({
    room: roomId,
    status: { $in: ["pending", "awaiting_confirmation"] },
  });

  const expenses = await Expense.find({ room: roomId });
  const rawDebts = buildRawDebtList(expenses);

  // Already-paid amounts are real, settled money — net them out before
  // computing the new plan, so a paid settlement doesn't get re-suggested
  // as still-owed after someone edits an unrelated expense.
  paidSettlements.forEach((s) => {
    rawDebts.push({ from: s.to.toString(), to: s.from.toString(), amount: s.amount });
  });

  const { transactions } = simplifyDebts(rawDebts);

  for (const { from, to, amount } of transactions) {
    const matchingInProgress = inProgressSettlements.find(
      (s) =>
        s.from.toString() === from &&
        s.to.toString() === to &&
        Math.abs(s.amount - amount) < 0.01
    );

    if (matchingInProgress) {
      // Same debt, same amount, still exists — recreate it carrying over
      // whichever side had already confirmed.
      await Settlement.create({
        room: roomId,
        from,
        to,
        amount,
        dueDate: matchingInProgress.dueDate,
        status: "awaiting_confirmation",
        payerConfirmedAt: matchingInProgress.payerConfirmedAt,
        receiverConfirmedAt: matchingInProgress.receiverConfirmedAt,
      });
    } else {
      await Settlement.create({
        room: roomId,
        from,
        to,
        amount,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        status: "pending",
      });
    }
  }
}
