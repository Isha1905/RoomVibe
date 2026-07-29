const Room = require("../models/Room");
const User = require("../models/User");

// Generate random invite code
function generateInviteCode() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// Create a new room
exports.createRoom = async (req, res) => {
  try {
    const { name } = req.body;
    const userId = req.user.id;

    if (!name) {
      return res.status(400).json({ error: "Room name is required" });
    }

    const inviteCode = generateInviteCode();
    
    const room = new Room({
      name,
      inviteCode,
      members: [userId],
    });

    await room.save();

    // Add room to user
    await User.findByIdAndUpdate(userId, { room: room._id });

    res.status(201).json({ success: true, room });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get user's room
exports.getRoom = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).populate("room");

    if (!user.room) {
      return res.status(404).json({ error: "User not in any room" });
    }

    res.json({ success: true, room: user.room });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get room details with members
exports.getRoomDetails = async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await Room.findById(roomId).populate("members", "-password");
    if (!room) {
      return res.status(404).json({ error: "Room not found" });
    }

    res.json({ success: true, room });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Join room with invite code
exports.joinRoom = async (req, res) => {
  try {
    const { inviteCode } = req.body;
    const userId = req.user.id;

    if (!inviteCode) {
      return res.status(400).json({ error: "Invite code is required" });
    }

    const room = await Room.findOne({ inviteCode });
    if (!room) {
      return res.status(404).json({ error: "Invalid invite code" });
    }

    // Check if user already in room
    if (room.members.includes(userId)) {
      return res.status(400).json({ error: "Already in this room" });
    }

    // Add user to room
    room.members.push(userId);
    await room.save();

    // Update user
    await User.findByIdAndUpdate(userId, { room: room._id });

    res.json({ success: true, message: "Joined room successfully", room });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update room
exports.updateRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { name } = req.body;

    const room = await Room.findByIdAndUpdate(
      roomId,
      { name },
      { new: true }
    );

    if (!room) {
      return res.status(404).json({ error: "Room not found" });
    }

    res.json({ success: true, room });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete room
exports.deleteRoom = async (req, res) => {
  try {
    const { roomId } = req.params;

    await Room.findByIdAndDelete(roomId);
    await User.updateMany({ room: roomId }, { room: null });

    res.json({ success: true, message: "Room deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get invite code
exports.getInviteCode = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).populate("room");

    if (!user.room) {
      return res.status(404).json({ error: "User not in any room" });
    }

    res.json({ success: true, inviteCode: user.room.inviteCode });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Leave room
exports.leaveRoom = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).populate("room");

    if (!user.room) {
      return res.status(400).json({ error: "Not in any room" });
    }

    const roomId = user.room._id;
    
    // Remove user from room members
    await Room.findByIdAndUpdate(roomId, { $pull: { members: userId } });

    // Remove room from user
    await User.findByIdAndUpdate(userId, { room: null });

    res.json({ success: true, message: "Left room" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
