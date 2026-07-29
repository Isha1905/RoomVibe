const Chore = require("../models/Chore");
const { createNotifications } = require("../utils/notificationHelper");

const NOTE_COLORS = ["pink", "lavender", "blue", "peach"];

// Create chore
exports.createChore = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { title, description, assignedTo, dueDate } = req.body;
    const userId = req.user.id;

    const existingCount = await Chore.countDocuments({ room: roomId });
    const noteColor = NOTE_COLORS[existingCount % NOTE_COLORS.length];

    const chore = new Chore({
      room: roomId,
      title,
      description: description || "",
      assignedTo,
      dueDate,
      status: "pending",
      noteColor,
      boardPosition: {
        x: 20 + (existingCount % 4) * 180,
        y: 20 + Math.floor(existingCount / 4) * 200,
      },
    });

    await chore.save();
    await chore.populate("assignedTo", "-password");

    // Notify the person the chore was assigned to (if not the creator)
    const io = req.app.get("io");
    await createNotifications({
      type: "chore_assigned",
      text: `You've been assigned a chore: ${title}${dueDate ? ` (due ${new Date(dueDate).toLocaleDateString()})` : ""}`,
      roomId,
      actorId: userId,
      recipientIds: [assignedTo],
      refId: chore._id,
      refModel: "Chore",
      io,
    });

    res.status(201).json({ success: true, chore });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get room chores
exports.getChores = async (req, res) => {
  try {
    const { roomId } = req.params;

    const chores = await Chore.find({ room: roomId })
      .populate("assignedTo", "-password")
      .sort({ dueDate: 1 });

    res.json({ success: true, chores });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Mark chore as done
exports.markChoreDone = async (req, res) => {
  try {
    const { choreId } = req.params;

    const chore = await Chore.findByIdAndUpdate(
      choreId,
      { status: "done", completedAt: new Date() },
      { new: true }
    );

    if (!chore) {
      return res.status(404).json({ error: "Chore not found" });
    }

    await chore.populate("assignedTo", "-password");

    res.json({ success: true, chore });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update chore
exports.updateChore = async (req, res) => {
  try {
    const { choreId } = req.params;
    const { title, description, assignedTo, dueDate, status } = req.body;

    const chore = await Chore.findByIdAndUpdate(
      choreId,
      { title, description, assignedTo, dueDate, status },
      { new: true }
    );

    if (!chore) {
      return res.status(404).json({ error: "Chore not found" });
    }

    await chore.populate("assignedTo", "-password");

    res.json({ success: true, chore });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete chore
exports.deleteChore = async (req, res) => {
  try {
    const { choreId } = req.params;

    await Chore.findByIdAndDelete(choreId);

    res.json({ success: true, message: "Chore deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update just the board position (called frequently while dragging,
// kept separate from updateChore so drags don't need to send the full
// chore payload every time)
exports.updateChorePosition = async (req, res) => {
  try {
    const { choreId } = req.params;
    const { x, y } = req.body;

    if (typeof x !== "number" || typeof y !== "number") {
      return res.status(400).json({ error: "x and y must be numbers" });
    }

    const chore = await Chore.findByIdAndUpdate(
      choreId,
      { boardPosition: { x, y } },
      { new: true }
    );

    if (!chore) {
      return res.status(404).json({ error: "Chore not found" });
    }

    res.json({ success: true, chore });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
