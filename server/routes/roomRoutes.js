const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
  createRoom,
  getRoom,
  getRoomDetails,
  joinRoom,
  updateRoom,
  deleteRoom,
  getInviteCode,
  leaveRoom,
} = require("../controllers/roomController");

const router = express.Router();

router.post("/", protect, createRoom);
router.get("/my-room", protect, getRoom);
router.get("/invite-code", protect, getInviteCode);
router.post("/join", protect, joinRoom);
router.post("/leave", protect, leaveRoom);
router.get("/:roomId", protect, getRoomDetails);
router.patch("/:roomId", protect, updateRoom);
router.delete("/:roomId", protect, deleteRoom);

module.exports = router;
