const mongoose = require("mongoose");

/**
 * A Room represents one hostel/PG group (e.g. "Sunrise PG · Room 4B").
 * Holds the shared "room song" state used for the 24h Insta-style playback.
 */
const roomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    inviteCode: {
      type: String,
      required: true,
      unique: true,
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    currentSong: {
      title: { type: String, default: null },
      artist: { type: String, default: null },
      albumArt: { type: String, default: null },
      // Spotify track ID — once Spotify is connected, this powers playback
      // via the Web Playback SDK. Until then, previewUrl (a 30s clip Spotify
      // provides publicly, no auth needed) gives basic playback today.
      spotifyTrackId: { type: String, default: null },
      previewUrl: { type: String, default: null },
      setBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
      expiresAt: { type: Date, default: null }, // now + 24h, checked on app open
      votes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    },
    songHistory: [
      {
        title: String,
        artist: String,
        albumArt: String,
        setBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        playedAt: { type: Date, default: Date.now },
        voteCount: { type: Number, default: 0 },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Room", roomSchema);
