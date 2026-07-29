const Comment = require("../models/Comment");
const Snap = require("../models/Snap");
const Room = require("../models/Room");
const { createNotifications } = require("../utils/notificationHelper");

// POST /api/rooms/:roomId/comments
exports.addComment = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { text, refModel, refId } = req.body;
    const userId = req.user.id;

    if (!text || !text.trim()) {
      return res.status(400).json({ error: "Comment text is required" });
    }
    if (!["Snap", "Song"].includes(refModel)) {
      return res.status(400).json({ error: "refModel must be Snap or Song" });
    }
    if (!refId) {
      return res.status(400).json({ error: "refId is required" });
    }

    const comment = new Comment({
      room: roomId,
      user: userId,
      text: text.trim(),
      refModel,
      refId,
    });

    await comment.save();
    await comment.populate("user", "-password");

    // Notify the original poster
    const io = req.app.get("io");
    const room = await Room.findById(roomId).select("members");
    let ownerId = null;

    if (refModel === "Snap") {
      const snap = await Snap.findById(refId).select("user");
      if (snap) ownerId = snap.user;
    } else if (refModel === "Song") {
      const r = await Room.findById(refId).select("currentSong");
      if (r?.currentSong?.setBy) ownerId = r.currentSong.setBy;
    }

    if (ownerId) {
      await createNotifications({
        type: refModel === "Snap" ? "snap_comment" : "song_comment",
        text: `${comment.user.name} commented: "${text.trim().slice(0, 50)}${text.trim().length > 50 ? "…" : ""}"`,
        roomId,
        actorId: userId,
        recipientIds: [ownerId.toString()],
        refId: comment._id,
        refModel: "Message",
        io,
      });
    }

    // Also broadcast to anyone viewing the snap/song right now
    if (io) {
      io.to(`room:${roomId}`).emit("new_comment", { comment, refModel, refId });
    }

    res.status(201).json({ success: true, comment });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/rooms/:roomId/comments?refModel=Snap&refId=xxx
exports.getComments = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { refModel, refId } = req.query;

    if (!refModel || !refId) {
      return res.status(400).json({ error: "refModel and refId are required query params" });
    }

    const comments = await Comment.find({ room: roomId, refModel, refId })
      .populate("user", "-password")
      .sort({ createdAt: 1 });

    res.json({ success: true, comments });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// DELETE /api/rooms/:roomId/comments/:commentId
exports.deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const userId = req.user.id;

    const comment = await Comment.findById(commentId);
    if (!comment) return res.status(404).json({ error: "Comment not found" });
    if (comment.user.toString() !== userId) {
      return res.status(403).json({ error: "You can only delete your own comments" });
    }

    await Comment.findByIdAndDelete(commentId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
