const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
  searchTracks,
  setRoomSong,
  getRoomSong,
  voteSong,
  getSongHistory,
} = require("../controllers/songController");

const router = express.Router({ mergeParams: true });

router.get("/search", protect, searchTracks);
router.get("/history", protect, getSongHistory);
router.get("/", protect, getRoomSong);
router.post("/", protect, setRoomSong);
router.post("/vote", protect, voteSong);

module.exports = router;
