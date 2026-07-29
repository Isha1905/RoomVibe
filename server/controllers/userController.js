const User = require("../models/User");
const Settlement = require("../models/Settlement");
const Chore = require("../models/Chore");

// Get user profile
exports.getUserProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId, "-password").populate("room");

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get trust score for a user in a room
exports.getTrustScore = async (req, res) => {
  try {
    const { userId } = req.params;
    const { roomId } = req.query;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Calculate metrics
    const settlements = await Settlement.find({
      $or: [{ from: userId }, { to: userId }],
      room: roomId,
    });

    const chores = await Chore.find({
      assignedTo: userId,
      room: roomId,
    });

    // On-time payment rate
    let onTimePayments = 0;
    let totalPayments = 0;

    settlements.forEach(settlement => {
      if (settlement.from.toString() === userId && settlement.status === "paid") {
        totalPayments++;
        if (new Date(settlement.paidAt) <= new Date(settlement.dueDate)) {
          onTimePayments++;
        }
      }
    });

    const onTimePaymentRate = totalPayments > 0 ? (onTimePayments / totalPayments) * 100 : 100;

    // Avg payment delay (days)
    let totalDelay = 0;
    let delayCount = 0;

    settlements.forEach(settlement => {
      if (settlement.from.toString() === userId && settlement.paidAt) {
        const delay = (new Date(settlement.paidAt) - new Date(settlement.dueDate)) / (1000 * 60 * 60 * 24);
        if (delay > 0) {
          totalDelay += delay;
          delayCount++;
        }
      }
    });

    const avgPaymentDelay = delayCount > 0 ? totalDelay / delayCount : 0;

    // Chore completion rate
    const doneChores = chores.filter(c => c.status === "done").length;
    const choreCompletionRate = chores.length > 0 ? (doneChores / chores.length) * 100 : 100;

    // Calculate overall trust score (0-100)
    const score = Math.round(
      (onTimePaymentRate * 0.4 + choreCompletionRate * 0.4 + Math.max(0, 100 - avgPaymentDelay * 10) * 0.2)
    );

    res.json({
      success: true,
      trustScore: {
        overall: Math.max(0, Math.min(100, score)),
        onTimePaymentRate: Math.round(onTimePaymentRate),
        choreCompletionRate: Math.round(choreCompletionRate),
        avgPaymentDelay: avgPaymentDelay.toFixed(1),
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all trust scores in a room
exports.getRoomTrustScores = async (req, res) => {
  try {
    const { roomId } = req.params;

    // Get all members in room
    const Room = require("../models/Room");
    const room = await Room.findById(roomId).populate("members");

    if (!room) {
      return res.status(404).json({ error: "Room not found" });
    }

    const trustScores = await Promise.all(
      room.members.map(async member => {
        const settlements = await Settlement.find({
          $or: [{ from: member._id }, { to: member._id }],
          room: roomId,
        });

        const chores = await Chore.find({
          assignedTo: member._id,
          room: roomId,
        });

        let onTimePayments = 0;
        let totalPayments = 0;
        let totalDelay = 0;
        let delayCount = 0;

        settlements.forEach(settlement => {
          if (settlement.from.toString() === member._id.toString() && settlement.status === "paid") {
            totalPayments++;
            if (new Date(settlement.paidAt) <= new Date(settlement.dueDate)) {
              onTimePayments++;
            }
            const delay = (new Date(settlement.paidAt) - new Date(settlement.dueDate)) / (1000 * 60 * 60 * 24);
            if (delay > 0) {
              totalDelay += delay;
              delayCount++;
            }
          }
        });

        const onTimePaymentRate = totalPayments > 0 ? (onTimePayments / totalPayments) * 100 : 100;
        const avgPaymentDelay = delayCount > 0 ? totalDelay / delayCount : 0;
        const doneChores = chores.filter(c => c.status === "done").length;
        const choreCompletionRate = chores.length > 0 ? (doneChores / chores.length) * 100 : 100;

        const score = Math.round(
          (onTimePaymentRate * 0.4 + choreCompletionRate * 0.4 + Math.max(0, 100 - avgPaymentDelay * 10) * 0.2)
        );

        return {
          user: member,
          trustScore: Math.max(0, Math.min(100, score)),
          onTimePaymentRate: Math.round(onTimePaymentRate),
          choreCompletionRate: Math.round(choreCompletionRate),
          avgPaymentDelay: avgPaymentDelay.toFixed(1),
        };
      })
    );

    res.json({ success: true, trustScores });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
