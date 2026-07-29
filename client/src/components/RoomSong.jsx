import { useState, useEffect, useRef } from "react";
import api from "../api/axios";
import CommentSection from "./CommentSection";
import { compressImage } from "../utils/fileToBase64";

/**
 * Room song player with three ways to set a song:
 * 1. Upload an MP3 file (works right now, no setup needed)
 * 2. Search Spotify (needs SPOTIFY_CLIENT_ID/SECRET in server/.env)
 * 3. (future) paste a direct URL
 *
 * The 30s Spotify preview_url or the uploaded MP3 data URL are both
 * stored in currentSong.previewUrl and played via the same <audio> element.
 */
function RoomSong({ roomId, currentUserId }) {
  const [currentSong, setCurrentSong] = useState(null);
  const [spotifyConfigured, setSpotifyConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [showPanel, setShowPanel] = useState(false);
  const [tab, setTab] = useState("upload"); // "upload" | "spotify"

  // Spotify search state
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  // MP3 upload state
  const [mp3Title, setMp3Title] = useState("");
  const [mp3Artist, setMp3Artist] = useState("");
  const [mp3File, setMp3File] = useState(null);
  const [mp3Preview, setMp3Preview] = useState(null); // base64 data URL
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef(null);

  // Playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    if (roomId) fetchSong();
  }, [roomId]);

  // Stop playing when song changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  }, [currentSong?.previewUrl]);

  const fetchSong = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/rooms/${roomId}/song`);
      setCurrentSong(res.data.currentSong);
      setSpotifyConfigured(res.data.spotifyConfigured);
    } catch (err) {
      console.error("Failed to fetch room song:", err);
    } finally {
      setLoading(false);
    }
  };

  // ------- Spotify -------
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setSearchError("");
    try {
      const res = await api.get(`/rooms/${roomId}/song/search`, { params: { q: query } });
      setResults(res.data.tracks);
    } catch (err) {
      setSearchError(err.response?.data?.error || "Search failed — try again");
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handlePickTrack = async (track) => {
    try {
      const res = await api.post(`/rooms/${roomId}/song`, track);
      setCurrentSong(res.data.currentSong);
      resetPanel();
    } catch (err) {
      setSearchError(err.response?.data?.error || "Failed to set the room song");
    }
  };

  // ------- MP3 Upload -------
  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("audio/")) {
      setUploadError("Please choose an audio file (MP3, M4A, OGG, WAV)");
      e.target.value = "";
      return;
    }

    // Pre-fill title/artist from filename if fields are empty
    const nameWithoutExt = file.name.replace(/\.[^/.]+$/, "");
    if (!mp3Title) setMp3Title(nameWithoutExt);

    // Convert to base64 data URL for storage
    const reader = new FileReader();
    reader.onload = () => {
      setMp3Preview(reader.result);
      setMp3File(file);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleUploadMp3 = async () => {
    if (!mp3Preview || !mp3Title.trim()) {
      setUploadError("Choose a file and fill in at least the title");
      return;
    }
    setUploading(true);
    setUploadError("");
    try {
      const res = await api.post(`/rooms/${roomId}/song`, {
        title: mp3Title.trim(),
        artist: mp3Artist.trim() || "Unknown artist",
        audioBase64: mp3Preview,
      });
      setCurrentSong(res.data.currentSong);
      resetPanel();
    } catch (err) {
      setUploadError(err.response?.data?.error || "Upload failed — try a smaller file");
    } finally {
      setUploading(false);
    }
  };

  const resetPanel = () => {
    setShowPanel(false);
    setQuery("");
    setResults([]);
    setSearchError("");
    setMp3Title("");
    setMp3Artist("");
    setMp3File(null);
    setMp3Preview(null);
    setUploadError("");
  };

  // ------- Vote & Playback -------
  const handleVote = async () => {
    try {
      await api.post(`/rooms/${roomId}/song/vote`);
      await fetchSong();
    } catch (err) {
      console.error("Failed to vote:", err);
    }
  };

  const togglePlayback = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => {});
    }
    setIsPlaying((p) => !p);
  };

  const hoursLeft = currentSong?.expiresAt
    ? Math.max(Math.ceil((new Date(currentSong.expiresAt) - Date.now()) / 3600000), 0)
    : 0;

  const hasVoted = currentSong?.votes?.some(
    (v) => v === currentUserId || v?._id === currentUserId
  );

  return (
    <div
      className="p-5 rounded-2xl"
      style={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border-color)" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h3
          className="font-display text-base font-medium flex items-center gap-2"
          style={{ color: "var(--text-primary)" }}
        >
          🎵 Room's song
        </h3>
        <button
          onClick={() => (showPanel ? resetPanel() : setShowPanel(true))}
          className="text-xs font-medium px-3 py-1.5 rounded-full transition-opacity hover:opacity-90"
          style={{ backgroundColor: "var(--accent-deep)", color: "white" }}
        >
          {showPanel ? "Cancel" : currentSong ? "Change" : "Set a song"}
        </button>
      </div>

      {/* Current song display */}
      {loading ? (
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Loading…
        </p>
      ) : !showPanel && currentSong ? (
        <>
          <div className="flex items-center gap-4">
            {/* Album art */}
            <div
              className="w-16 h-16 rounded-xl flex items-center justify-center text-2xl shrink-0 overflow-hidden"
              style={{ backgroundColor: "var(--bg-secondary)" }}
            >
              {currentSong.albumArt ? (
                <img src={currentSong.albumArt} alt="" className="w-full h-full object-cover" />
              ) : (
                "🎵"
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>
                {currentSong.title}
              </p>
              <p className="text-xs truncate" style={{ color: "var(--text-secondary)" }}>
                {currentSong.artist}
              </p>
              <p className="text-[11px] mt-1" style={{ color: "var(--text-secondary)" }}>
                Set by {currentSong.setBy?.name || "someone"} · {hoursLeft}h left
              </p>
            </div>

            {/* Controls */}
            <div className="flex flex-col items-center gap-2 shrink-0">
              {currentSong.previewUrl ? (
                <>
                  <button
                    onClick={togglePlayback}
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: "var(--accent-deep)" }}
                    title={isPlaying ? "Pause" : "Play"}
                  >
                    {isPlaying ? "⏸" : "▶"}
                  </button>
                  <audio
                    ref={audioRef}
                    src={currentSong.previewUrl}
                    onEnded={() => setIsPlaying(false)}
                    onPause={() => setIsPlaying(false)}
                    onPlay={() => setIsPlaying(true)}
                  />
                </>
              ) : (
                <span className="text-[10px] text-center" style={{ color: "var(--text-secondary)" }}>
                  No audio
                </span>
              )}
              <button
                onClick={handleVote}
                className="text-xs flex items-center gap-1 transition-opacity hover:opacity-80"
                style={{ color: hasVoted ? "var(--accent-deep)" : "var(--text-secondary)" }}
                title={hasVoted ? "Unlike" : "Like this song"}
              >
                {hasVoted ? "❤️" : "🤍"} {currentSong.votes?.length || 0}
              </button>
            </div>
          </div>

          {/* Comment toggle */}
          <button
            onClick={() => setShowComments((s) => !s)}
            className="mt-3 text-xs flex items-center gap-1.5 transition-opacity hover:opacity-80"
            style={{ color: "var(--text-secondary)" }}
          >
            💬 {showComments ? "Hide comments" : "View comments"}
          </button>

          {showComments && roomId && (
            <CommentSection
              roomId={roomId}
              refModel="Song"
              refId={roomId}
              currentUserId={currentUserId}
            />
          )}
        </>
      ) : !showPanel ? (
        <p className="text-sm text-center py-4" style={{ color: "var(--text-secondary)" }}>
          No song set yet — pick one for the room!
        </p>
      ) : null}

      {/* Song picker panel */}
      {showPanel && (
        <div>
          {/* Tab switcher */}
          <div
            className="flex rounded-xl overflow-hidden mb-4"
            style={{ border: "1px solid var(--border-color)" }}
          >
            {["upload", "spotify"].map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className="flex-1 py-2 text-xs font-medium transition-colors"
                style={{
                  backgroundColor: tab === t ? "var(--accent-deep)" : "transparent",
                  color: tab === t ? "white" : "var(--text-secondary)",
                }}
              >
                {t === "upload" ? "📁 Upload MP3" : "🎵 Spotify Search"}
              </button>
            ))}
          </div>

          {/* Upload tab */}
          {tab === "upload" && (
            <div className="space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={handleFileSelect}
              />

              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-3 rounded-xl text-sm font-medium border-2 border-dashed transition-opacity hover:opacity-80"
                style={{ borderColor: "var(--accent-deep)", color: "var(--accent-deep)", backgroundColor: "transparent" }}
              >
                {mp3File ? `📄 ${mp3File.name}` : "Click to choose an MP3 / audio file"}
              </button>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={mp3Title}
                  onChange={(e) => setMp3Title(e.target.value)}
                  placeholder="Song title"
                  className="px-3 py-2 rounded-xl text-sm"
                  style={{ border: "1px solid var(--border-color)", backgroundColor: "var(--bg-primary)", color: "var(--text-primary)" }}
                />
                <input
                  type="text"
                  value={mp3Artist}
                  onChange={(e) => setMp3Artist(e.target.value)}
                  placeholder="Artist (optional)"
                  className="px-3 py-2 rounded-xl text-sm"
                  style={{ border: "1px solid var(--border-color)", backgroundColor: "var(--bg-primary)", color: "var(--text-primary)" }}
                />
              </div>

              {/* Local preview before uploading */}
              {mp3Preview && (
                <audio controls src={mp3Preview} className="w-full" style={{ height: "32px" }} />
              )}

              {uploadError && (
                <p className="text-xs rounded-lg px-3 py-2" style={{ backgroundColor: "var(--error-bg)", color: "var(--error-text)" }}>
                  {uploadError}
                </p>
              )}

              <button
                onClick={handleUploadMp3}
                disabled={!mp3Preview || !mp3Title.trim() || uploading}
                className="w-full py-2.5 rounded-xl text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                style={{ backgroundColor: "var(--accent-deep)" }}
              >
                {uploading ? "Setting as room song…" : "Set as room song for 24h"}
              </button>
            </div>
          )}

          {/* Spotify tab */}
          {tab === "spotify" && (
            <div>
              {!spotifyConfigured && (
                <p
                  className="text-xs rounded-lg px-3 py-2 mb-3"
                  style={{ backgroundColor: "var(--error-bg)", color: "var(--error-text)" }}
                >
                  Spotify search isn't configured yet. Add SPOTIFY_CLIENT_ID and
                  SPOTIFY_CLIENT_SECRET to server/.env (see README for steps), or
                  use the MP3 upload tab instead — it works right now.
                </p>
              )}

              <form onSubmit={handleSearch} className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search for a song or artist…"
                  className="flex-1 px-3 py-2 rounded-xl text-sm"
                  style={{ border: "1px solid var(--border-color)", backgroundColor: "var(--bg-primary)", color: "var(--text-primary)" }}
                />
                <button
                  type="submit"
                  disabled={searching || !spotifyConfigured}
                  className="px-4 py-2 rounded-xl text-sm font-medium text-white disabled:opacity-50"
                  style={{ backgroundColor: "var(--accent-deep)" }}
                >
                  {searching ? "…" : "Search"}
                </button>
              </form>

              {searchError && (
                <p className="text-xs rounded-lg px-3 py-2 mb-3" style={{ backgroundColor: "var(--error-bg)", color: "var(--error-text)" }}>
                  {searchError}
                </p>
              )}

              {results.length > 0 && (
                <div className="space-y-1.5 max-h-56 overflow-y-auto">
                  {results.map((track) => (
                    <button
                      key={track.spotifyTrackId}
                      onClick={() => handlePickTrack(track)}
                      className="w-full flex items-center gap-3 p-2 rounded-xl text-left hover:opacity-85 transition-opacity"
                      style={{ backgroundColor: "var(--bg-secondary)" }}
                    >
                      <div
                        className="w-10 h-10 rounded-lg overflow-hidden shrink-0 flex items-center justify-center"
                        style={{ backgroundColor: "var(--bg-primary)" }}
                      >
                        {track.albumArt ? (
                          <img src={track.albumArt} alt="" className="w-full h-full object-cover" />
                        ) : (
                          "🎵"
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium truncate" style={{ color: "var(--text-primary)" }}>
                          {track.title}
                        </p>
                        <p className="text-[11px] truncate" style={{ color: "var(--text-secondary)" }}>
                          {track.artist}
                          {!track.previewUrl && (
                            <span className="ml-1 opacity-60">(no preview)</span>
                          )}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default RoomSong;
