const Notification = require("../models/Notification");

/**
 * Creates a notification for each user in `recipientIds` (excluding the
 * actor who triggered the event), persists them to the database, and
 * emits a socket event so the recipient's bell icon updates in real time
 * without a page refresh.
 *
 * @param {object} opts
 * @param {string}   opts.type         - Notification type enum value
 * @param {string}   opts.text         - Human-readable summary
 * @param {string}   opts.roomId       - Room the event happened in
 * @param {string}   opts.actorId      - User who triggered the event (excluded from recipients)
 * @param {string[]} opts.recipientIds - All room member IDs to potentially notify
 * @param {string}   [opts.refId]      - Optional reference document ID
 * @param {string}   [opts.refModel]   - Optional reference model name
 * @param {object}   [opts.io]         - socket.io server instance for real-time delivery
 */
async function createNotifications({ type, text, roomId, actorId, recipientIds, refId, refModel, io }) {
  try {
    const targets = recipientIds.filter((id) => id.toString() !== actorId.toString());

    const notifications = await Notification.insertMany(
      targets.map((userId) => ({
        user: userId,
        room: roomId,
        type,
        text,
        refId: refId || null,
        refModel: refModel || null,
        read: false,
      }))
    );

    // Emit to each recipient's personal socket room so their bell
    // updates live. Socket rooms are keyed by user ID string — see
    // server.js where sockets join their user's room on connect.
    if (io) {
      for (const notif of notifications) {
        io.to(`user:${notif.user.toString()}`).emit("notification", notif);
      }
    }

    return notifications;
  } catch (err) {
    // Non-fatal — a failed notification should never crash the primary request
    console.error("Failed to create notifications:", err.message);
    return [];
  }
}

module.exports = { createNotifications };
