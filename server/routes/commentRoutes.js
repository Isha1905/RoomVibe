const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { addComment, getComments, deleteComment } = require("../controllers/commentController");

const router = express.Router({ mergeParams: true });

router.post("/", protect, addComment);
router.get("/", protect, getComments);
router.delete("/:commentId", protect, deleteComment);

module.exports = router;
