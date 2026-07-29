const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
  createChore,
  getChores,
  markChoreDone,
  updateChore,
  deleteChore,
  updateChorePosition,
} = require("../controllers/choreController");

const router = express.Router({ mergeParams: true });

router.post("/", protect, createChore);
router.get("/", protect, getChores);
router.patch("/:choreId", protect, updateChore);
router.patch("/:choreId/done", protect, markChoreDone);
router.patch("/:choreId/position", protect, updateChorePosition);
router.delete("/:choreId", protect, deleteChore);

module.exports = router;
