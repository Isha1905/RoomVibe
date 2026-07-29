const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
  getNotifications,
  markAllRead,
  markOneRead,
} = require("../controllers/notificationController");

const router = express.Router();

router.get("/", protect, getNotifications);
router.post("/mark-read", protect, markAllRead);
router.post("/:id/read", protect, markOneRead);

module.exports = router;
