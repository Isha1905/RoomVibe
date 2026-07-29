const Notification = require("../models/Notification");

// GET /api/notifications — paginated, most recent first
exports.getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 30 } = req.query;

    const notifications = await Notification.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(Number(limit));

    const unreadCount = await Notification.countDocuments({ user: userId, read: false });

    res.json({ success: true, notifications, unreadCount });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST /api/notifications/mark-read — mark all as read (called when bell is opened)
exports.markAllRead = async (req, res) => {
  try {
    const userId = req.user.id;

    await Notification.updateMany({ user: userId, read: false }, { read: true });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST /api/notifications/:id/read — mark one as read
exports.markOneRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    await Notification.findOneAndUpdate({ _id: id, user: userId }, { read: true });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
