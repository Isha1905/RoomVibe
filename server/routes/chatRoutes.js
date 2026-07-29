const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { sendMessage, getMessages } = require("../controllers/chatController");

const router = express.Router({ mergeParams: true });

router.post("/", protect, sendMessage);
router.get("/", protect, getMessages);

module.exports = router;
