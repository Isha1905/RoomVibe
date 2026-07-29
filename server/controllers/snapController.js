const Snap = require("../models/Snap");
const { createNotifications } = require("../utils/notificationHelper");

// Roughly 6MB as base64 (base64 inflates size by ~33%, so this caps the
// original image around 4.5MB) — generous for a phone photo, well under
// MongoDB's 16MB document limit once the rest of the document is added.
const MAX_IMAGE_LENGTH = 6 * 1024 * 1024;

const REACTION_EMOJIS = ["👍", "😂", "❤️", "🔥"];

// Create snap
exports.createSnap = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { imageUrl, caption, privacy } = req.body;
    const userId = req.user.id;

    if (!imageUrl) {
      return res.status(400).json({ error: "Image is required" });
    }
    if (imageUrl.length > MAX_IMAGE_LENGTH) {
      return res.status(413).json({ error: "Image is too large — try a smaller photo" });
    }

    const snap = new Snap({
      room: roomId,
      user: userId,
      imageUrl,
      caption: caption || "",
      privacy: privacy === "private" ? "private" : "room",
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24h
    });

    await snap.save();
    await snap.populate("user", "-password");

    res.status(201).json({ success: true, snap });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get room snaps (active only — TTL index handles deletion of expired ones,
// but we also filter defensively here in case the TTL sweep hasn't run yet)
exports.getSnaps = async (req, res) => {
  try {
    const { roomId } = req.params;

    const snaps = await Snap.find({
      room: roomId,
      expiresAt: { $gt: new Date() },
    })
      .populate("user", "-password")
      .populate("reactions.user", "name")
      .sort({ createdAt: -1 });

    res.json({ success: true, snaps });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete snap — only the original poster should be able to do this
exports.deleteSnap = async (req, res) => {
  try {
    const { snapId } = req.params;
    const userId = req.user.id;

    const snap = await Snap.findById(snapId);
    if (!snap) {
      return res.status(404).json({ error: "Snap not found" });
    }
    if (snap.user.toString() !== userId) {
      return res.status(403).json({ error: "You can only delete your own snaps" });
    }

    await Snap.findByIdAndDelete(snapId);

    res.json({ success: true, message: "Snap deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Toggle a reaction (add if not present, remove if the same user+emoji
// combo already exists — same pattern as a "like" toggle)
exports.toggleReaction = async (req, res) => {
  try {
    const { snapId } = req.params;
    const { emoji } = req.body;
    const userId = req.user.id;

    if (!REACTION_EMOJIS.includes(emoji)) {
      return res.status(400).json({ error: "Invalid reaction emoji" });
    }

    const snap = await Snap.findById(snapId);
    if (!snap) {
      return res.status(404).json({ error: "Snap not found" });
    }

    const existingIndex = snap.reactions.findIndex(
      (r) => r.user.toString() === userId && r.emoji === emoji
    );

    const isAdding = existingIndex < 0;

    if (existingIndex >= 0) {
      snap.reactions.splice(existingIndex, 1);
    } else {
      snap.reactions.push({ user: userId, emoji });
    }

    await snap.save();
    await snap.populate("reactions.user", "name");

    // Only notify when adding a reaction, not when removing
    if (isAdding && snap.user.toString() !== userId) {
      const io = req.app.get("io");
      await createNotifications({
        type: "snap_reaction",
        text: `Someone reacted ${emoji} to your snap`,
        roomId: snap.room,
        actorId: userId,
        recipientIds: [snap.user.toString()],
        refId: snap._id,
        refModel: "Snap",
        io,
      });
    }

    res.json({ success: true, reactions: snap.reactions });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
