const Message = require("../models/Message");
const Room = require("../models/Room");
const { createNotifications } = require("../utils/notificationHelper");

// POST /api/rooms/:roomId/chat
exports.sendMessage = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { text } = req.body;
    const userId = req.user.id;

    if (!text || !text.trim()) {
      return res.status(400).json({ error: "Message text is required" });
    }

    const message = new Message({
      room: roomId,
      user: userId,
      text: text.trim(),
      type: "chat",
    });

    await message.save();
    await message.populate("user", "-password");

    // Broadcast the new message to everyone in the room socket channel
    const io = req.app.get("io");
    if (io) {
      io.to(`room:${roomId}`).emit("chat_message", message);
    }

    // Notify all other room members
    const room = await Room.findById(roomId).select("members");
    if (room) {
      await createNotifications({
        type: "chat_message",
        text: `${message.user.name}: ${text.trim().slice(0, 60)}${text.trim().length > 60 ? "…" : ""}`,
        roomId,
        actorId: userId,
        recipientIds: room.members.map((m) => m.toString()),
        refId: message._id,
        refModel: "Message",
        io,
      });
    }

    res.status(201).json({ success: true, message });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/rooms/:roomId/chat?before=<messageId>&limit=50
// Paginated — fetches the 50 messages before a given ID (or the most
// recent 50 if no cursor given), newest first so the client can append
// as the user scrolls up (standard chat pagination pattern).
exports.getMessages = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { before, limit = 50 } = req.query;

    const query = { room: roomId };
    if (before) {
      const anchor = await Message.findById(before).select("createdAt");
      if (anchor) {
        query.createdAt = { $lt: anchor.createdAt };
      }
    }

    const messages = await Message.find(query)
      .populate("user", "-password")
      .sort({ createdAt: -1 })
      .limit(Number(limit));

    // Reverse so client gets them in chronological order
    res.json({ success: true, messages: messages.reverse() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
