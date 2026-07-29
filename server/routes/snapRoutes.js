const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
  createSnap,
  getSnaps,
  deleteSnap,
  toggleReaction,
} = require("../controllers/snapController");

const router = express.Router({ mergeParams: true });

router.post("/", protect, createSnap);
router.get("/", protect, getSnaps);
router.delete("/:snapId", protect, deleteSnap);
router.post("/:snapId/react", protect, toggleReaction);

module.exports = router;
