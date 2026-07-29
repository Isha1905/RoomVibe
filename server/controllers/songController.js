const Room = require("../models/Room");
const { createNotifications } = require("../utils/notificationHelper");

/**
 * Spotify integration notes:
 * --------------------------
 * Spotify's Web API requires an app registered at
 * https://developer.spotify.com/dashboard (free, ~5 min). Once you have a
 * Client ID + Client Secret, set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET
 * in server/.env and searchTracks below will work immediately — no other
 * code changes needed.
 *
 * We use the Client Credentials flow (app-level auth, not per-user login)
 * since search doesn't need to act on behalf of a specific Spotify user —
 * it's simpler than full OAuth and sufficient for "search and pick a song".
 *
 * Full in-app playback of complete tracks would additionally require the
 * Web Playback SDK + a Spotify Premium account on the listener's side and
 * a full OAuth user-login flow — that's a larger lift than search, and not
 * something we build until you confirm you want to go that far. Until then,
 * we use Spotify's 30-second preview_url (public, no extra auth) for
 * in-room playback, which is what currentSong.previewUrl holds.
 */

let cachedToken = null;
let cachedTokenExpiry = 0;

async function getSpotifyAppToken() {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error(
      "Spotify isn't configured yet. Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET to server/.env — see the comment at the top of songController.js for setup steps."
    );
  }

  if (cachedToken && Date.now() < cachedTokenExpiry) {
    return cachedToken;
  }

  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: "Basic " + Buffer.from(`${clientId}:${clientSecret}`).toString("base64"),
    },
    body: "grant_type=client_credentials",
  });

  if (!response.ok) {
    throw new Error("Failed to authenticate with Spotify — check your Client ID/Secret");
  }

  const data = await response.json();
  cachedToken = data.access_token;
  cachedTokenExpiry = Date.now() + (data.expires_in - 60) * 1000; // refresh 60s early

  return cachedToken;
}

// GET /api/rooms/:roomId/song/search?q=...
exports.searchTracks = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || !q.trim()) {
      return res.status(400).json({ error: "Search query is required" });
    }

    const token = await getSpotifyAppToken();

    const response = await fetch(
      `https://api.spotify.com/v1/search?q=${encodeURIComponent(q)}&type=track&limit=10`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    if (!response.ok) {
      throw new Error("Spotify search request failed");
    }

    const data = await response.json();
    const tracks = (data.tracks?.items || []).map((t) => ({
      spotifyTrackId: t.id,
      title: t.name,
      artist: t.artists.map((a) => a.name).join(", "),
      albumArt: t.album?.images?.[0]?.url || null,
      previewUrl: t.preview_url, // may be null — Spotify doesn't provide previews for every track
    }));

    res.json({ success: true, tracks });
  } catch (error) {
    res.status(error.message.includes("isn't configured") ? 503 : 500).json({ error: error.message });
  }
};

// POST /api/rooms/:roomId/song  { spotifyTrackId?, title, artist, albumArt?, previewUrl?, audioBase64? }
exports.setRoomSong = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { spotifyTrackId, title, artist, albumArt, previewUrl, audioBase64 } = req.body;
    const userId = req.user.id;

    if (!title || !artist) {
      return res.status(400).json({ error: "title and artist are required" });
    }

    // Size guard for base64 audio — MP3s can be larger than images.
    // 20MB as base64 ≈ 15MB actual audio ≈ ~10 min at 192kbps, more than enough
    // for a room vibe song without bloating the DB document.
    if (audioBase64 && audioBase64.length > 20 * 1024 * 1024) {
      return res.status(413).json({ error: "Audio file is too large — try a shorter clip (max ~15MB)" });
    }

    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ error: "Room not found" });
    }

    // Archive the outgoing song into history before overwriting
    if (room.currentSong?.title) {
      room.songHistory.unshift({
        title: room.currentSong.title,
        artist: room.currentSong.artist,
        albumArt: room.currentSong.albumArt,
        setBy: room.currentSong.setBy,
        playedAt: room.currentSong.expiresAt
          ? new Date(room.currentSong.expiresAt.getTime() - 24 * 60 * 60 * 1000)
          : new Date(),
        voteCount: room.currentSong.votes?.length || 0,
      });
      room.songHistory = room.songHistory.slice(0, 50);
    }

    room.currentSong = {
      title,
      artist,
      albumArt: albumArt || null,
      spotifyTrackId: spotifyTrackId || null,
      // previewUrl takes a Spotify preview URL or any direct audio URL;
      // audioBase64 takes a data URL from a local MP3 upload. We store
      // whichever is provided, preferring the explicit previewUrl if both
      // somehow arrive (shouldn't happen in practice).
      previewUrl: previewUrl || audioBase64 || null,
      setBy: userId,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      votes: [],
    };

    await room.save();
    await room.populate("currentSong.setBy", "name");

    res.json({ success: true, currentSong: room.currentSong });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/rooms/:roomId/song
exports.getRoomSong = async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await Room.findById(roomId).populate("currentSong.setBy", "name");
    if (!room) {
      return res.status(404).json({ error: "Room not found" });
    }

    // If the song has expired, report it as cleared rather than letting
    // the frontend keep "playing" a stale entry
    const isExpired =
      room.currentSong?.expiresAt && new Date(room.currentSong.expiresAt) < new Date();

    res.json({
      success: true,
      currentSong: isExpired ? null : room.currentSong,
      spotifyConfigured: Boolean(process.env.SPOTIFY_CLIENT_ID && process.env.SPOTIFY_CLIENT_SECRET),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// POST /api/rooms/:roomId/song/vote — toggle current user's vote on the room song
exports.voteSong = async (req, res) => {
  try {
    const { roomId } = req.params;
    const userId = req.user.id;

    const room = await Room.findById(roomId);
    if (!room || !room.currentSong?.title) {
      return res.status(404).json({ error: "No song is currently set for this room" });
    }

    const voteIndex = room.currentSong.votes.findIndex((v) => v.toString() === userId);
    const isAdding = voteIndex < 0;

    if (voteIndex >= 0) {
      room.currentSong.votes.splice(voteIndex, 1);
    } else {
      room.currentSong.votes.push(userId);
    }

    await room.save();

    // Notify the person who set the song when someone likes it
    if (isAdding && room.currentSong.setBy && room.currentSong.setBy.toString() !== userId) {
      const io = req.app.get("io");
      await createNotifications({
        type: "song_liked",
        text: `Someone liked "${room.currentSong.title}" — ${room.currentSong.votes.length} ❤️ total`,
        roomId,
        actorId: userId,
        recipientIds: [room.currentSong.setBy.toString()],
        io,
      });
    }

    res.json({ success: true, voteCount: room.currentSong.votes.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET /api/rooms/:roomId/song/history
exports.getSongHistory = async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await Room.findById(roomId).populate("songHistory.setBy", "name");
    if (!room) {
      return res.status(404).json({ error: "Room not found" });
    }

    res.json({ success: true, history: room.songHistory || [] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
