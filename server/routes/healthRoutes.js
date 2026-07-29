const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

/**
 * GET /api/health
 * Simple route the frontend pings on load to confirm the API is reachable
 * and to report whether MongoDB is currently connected. Useful during
 * setup before a real Atlas URI is added to .env.
 */
router.get("/", (req, res) => {
  const dbStates = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };

  res.json({
    status: "ok",
    message: "RoomVibe API is alive 🎉",
    database: dbStates[mongoose.connection.readyState],
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
