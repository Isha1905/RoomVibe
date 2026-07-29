import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { useRoom } from "../context/RoomContext";
import { useSocket } from "../context/SocketContext";
import Navbar from "../components/Navbar";
import api from "../api/axios";

function Chat() {
  const { user, logout } = useAuth();
  const { room } = useRoom();
  const { socket } = useSocket();

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const bottomRef = useRef(null);
  const topRef = useRef(null);

  useEffect(() => {
    if (!room) return;
    loadMessages();

    if (socket) {
      socket.emit("join_room", room._id);
      socket.on("chat_message", handleIncomingMessage);
    }

    return () => {
      if (socket) {
        socket.off("chat_message", handleIncomingMessage);
        socket.emit("leave_room", room._id);
      }
    };
  }, [room, socket]);

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loadMessages = async (before = null) => {
    try {
      const params = before ? { before, limit: 50 } : { limit: 50 };
      const res = await api.get(`/rooms/${room._id}/chat`, { params });
      const fetched = res.data.messages || [];
      if (before) {
        setMessages((prev) => [...fetched, ...prev]);
      } else {
        setMessages(fetched);
      }
      setHasMore(fetched.length === 50);
    } catch (err) {
      console.error("Failed to load messages:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleIncomingMessage = (msg) => {
    setMessages((prev) => {
      // Deduplicate in case our own POST response already added it
      if (prev.some((m) => m._id === msg._id)) return prev;
      return [...prev, msg];
    });
  };

  const handleLoadMore = () => {
    if (messages.length > 0) {
      loadMessages(messages[0]._id);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || sending) return;

    const messageText = text.trim();
    setText("");
    setSending(true);

    try {
      const res = await api.post(`/rooms/${room._id}/chat`, { text: messageText });
      // Add the confirmed message locally — socket will also emit it,
      // the deduplication in handleIncomingMessage prevents a double-add
      setMessages((prev) => {
        if (prev.some((m) => m._id === res.data.message._id)) return prev;
        return [...prev, res.data.message];
      });
    } catch (err) {
      // Restore the text if the send failed so the user can retry
      setText(messageText);
    } finally {
      setSending(false);
    }
  };

  const isMe = (msg) => msg.user?._id === user?.id;

  const initialsOf = (name = "") =>
    name
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  const formatTime = (iso) =>
    new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const formatDateSep = (iso) =>
    new Date(iso).toLocaleDateString([], { weekday: "long", month: "short", day: "numeric" });

  // Insert date separators between messages on different days
  const messagesWithSeps = messages.reduce((acc, msg, i) => {
    const prevMsg = messages[i - 1];
    const msgDate = new Date(msg.createdAt).toDateString();
    const prevDate = prevMsg ? new Date(prevMsg.createdAt).toDateString() : null;
    if (msgDate !== prevDate) {
      acc.push({ type: "separator", date: msg.createdAt, id: `sep-${i}` });
    }
    acc.push({ ...msg, type: "message" });
    return acc;
  }, []);

  return (
    <div style={{ backgroundColor: "var(--bg-primary)", height: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar onLogout={logout} />

      {/* Header */}
      <div
        className="px-6 py-3 flex items-center justify-between shrink-0"
        style={{ backgroundColor: "var(--bg-card)", borderBottom: "1px solid var(--border-color)" }}
      >
        <div>
          <h2 className="font-display font-medium" style={{ color: "var(--text-primary)" }}>
            💬 {room?.name || "Room chat"}
          </h2>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            Group chat — everyone in the room can see this
          </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {hasMore && !loading && (
          <div className="text-center mb-4">
            <button
              onClick={handleLoadMore}
              className="text-xs px-4 py-1.5 rounded-full transition-opacity hover:opacity-80"
              style={{ backgroundColor: "var(--bg-secondary)", color: "var(--text-secondary)" }}
            >
              Load older messages
            </button>
          </div>
        )}

        {loading ? (
          <p className="text-center py-10 text-sm" style={{ color: "var(--text-secondary)" }}>
            Loading…
          </p>
        ) : messages.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">💬</p>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              No messages yet — say hi to your roommates!
            </p>
          </div>
        ) : (
          <div className="space-y-1 max-w-3xl mx-auto">
            {messagesWithSeps.map((item) => {
              if (item.type === "separator") {
                return (
                  <div key={item.id} className="flex items-center gap-3 my-4">
                    <div className="flex-1 h-px" style={{ backgroundColor: "var(--border-color)" }} />
                    <span className="text-xs px-2 shrink-0" style={{ color: "var(--text-secondary)" }}>
                      {formatDateSep(item.date)}
                    </span>
                    <div className="flex-1 h-px" style={{ backgroundColor: "var(--border-color)" }} />
                  </div>
                );
              }

              const mine = isMe(item);

              return (
                <div key={item._id} className={`flex gap-2 items-end ${mine ? "flex-row-reverse" : ""}`}>
                  {!mine && (
                    <div
                      className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs font-bold"
                      style={{ backgroundColor: "var(--accent-pink)", color: "var(--text-primary)" }}
                    >
                      {initialsOf(item.user?.name)}
                    </div>
                  )}

                  <div className={`max-w-xs lg:max-w-md ${mine ? "items-end" : "items-start"} flex flex-col`}>
                    {!mine && (
                      <p className="text-[11px] mb-0.5 px-1" style={{ color: "var(--text-secondary)" }}>
                        {item.user?.name}
                      </p>
                    )}
                    <div
                      className="px-4 py-2 rounded-2xl text-sm leading-relaxed"
                      style={{
                        backgroundColor: mine ? "var(--accent-deep)" : "var(--bg-card)",
                        color: mine ? "white" : "var(--text-primary)",
                        borderRadius: mine ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                        border: mine ? "none" : "1px solid var(--border-color)",
                      }}
                    >
                      {item.text}
                    </div>
                    <p className="text-[10px] mt-1 px-1" style={{ color: "var(--text-secondary)" }}>
                      {formatTime(item.createdAt)}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={handleSend}
        className="px-6 py-4 shrink-0 flex gap-3 items-end"
        style={{ backgroundColor: "var(--bg-card)", borderTop: "1px solid var(--border-color)" }}
      >
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Message the room…"
          maxLength={1000}
          className="flex-1 px-4 py-2.5 rounded-2xl text-sm resize-none"
          style={{ border: "1px solid var(--border-color)", backgroundColor: "var(--bg-primary)", color: "var(--text-primary)" }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend(e);
            }
          }}
        />
        <button
          type="submit"
          disabled={!text.trim() || sending}
          className="w-10 h-10 rounded-full flex items-center justify-center text-white transition-opacity disabled:opacity-40"
          style={{ backgroundColor: "var(--accent-deep)" }}
        >
          {sending ? "…" : "↑"}
        </button>
      </form>
    </div>
  );
}

export default Chat;
