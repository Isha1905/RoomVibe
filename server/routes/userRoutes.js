const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
  getUserProfile,
  getTrustScore,
  getRoomTrustScores,
} = require("../controllers/userController");

const router = express.Router();

// User profile
router.get("/:userId", protect, getUserProfile);
router.get("/:userId/trust-score", protect, getTrustScore);

// Trust scores (room level)
router.get("/room/:roomId/trust-scores", protect, getRoomTrustScores);

module.exports = router;
