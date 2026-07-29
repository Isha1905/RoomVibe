import { useState, useRef, useEffect } from "react";
import { NavLink as RouterNavLink, useNavigate } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";
import { useNotifications } from "../context/NotificationContext";

const NOTIFICATION_ICONS = {
  expense_added: "💰",
  expense_updated: "✏️",
  chore_assigned: "🧹",
  snap_reaction: "📸",
  snap_comment: "💬",
  song_liked: "❤️",
  song_comment: "🎵",
  chat_message: "💬",
  settlement_confirmed: "✅",
};

export const Navbar = ({ onLogout = null }) => {
  const navigate = useNavigate();
  const { notifications, unreadCount, markAllRead } = useNotifications();
  const [bellOpen, setBellOpen] = useState(false);
  const bellRef = useRef(null);

  // Close the dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setBellOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleBellClick = () => {
    setBellOpen((s) => !s);
    if (!bellOpen && unreadCount > 0) {
      markAllRead();
    }
  };

  const handleLogout = () => {
    if (onLogout) onLogout();
    navigate("/login");
  };

  return (
    <nav
      className="sticky top-0 z-50 shadow-md"
      style={{ backgroundColor: "var(--navbar-bg)" }}
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Brand */}
        <div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => navigate("/dashboard")}
        >
          <span className="text-3xl">🏠</span>
          <div>
            <h1 className="font-display text-2xl font-medium" style={{ color: "var(--accent-deep)" }}>
              Room<span style={{ color: "var(--accent-lavender)" }}>Vibe</span>
            </h1>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              Shared living, simplified
            </p>
          </div>
        </div>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-6">
          <NavItem to="/snaps" icon="📸">Snaps</NavItem>
          <NavItem to="/chat" icon="💬">Chat</NavItem>
          <NavItem to="/chores" icon="🧹">Chores</NavItem>
          <NavItem to="/expenses" icon="💰">Expenses</NavItem>
          <NavItem to="/dashboard" icon="👥">Dashboard</NavItem>
        </div>

        {/* Right side: bell + theme + logout */}
        <div className="flex items-center gap-3">
          {/* Notification bell */}
          <div ref={bellRef} className="relative">
            <button
              onClick={handleBellClick}
              className="relative p-2 rounded-full transition-opacity hover:opacity-85"
              style={{ backgroundColor: "var(--bg-secondary)" }}
              title="Notifications"
            >
              <span className="text-lg">🔔</span>
              {unreadCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 text-[10px] font-bold text-white rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1"
                  style={{ backgroundColor: "var(--accent-deep)" }}
                >
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            {bellOpen && (
              <div
                className="absolute right-0 mt-2 w-80 rounded-2xl shadow-xl overflow-hidden z-50"
                style={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border-color)" }}
              >
                <div
                  className="px-4 py-3 flex items-center justify-between"
                  style={{ borderBottom: "1px solid var(--border-color)" }}
                >
                  <p className="font-display font-medium text-sm" style={{ color: "var(--text-primary)" }}>
                    Notifications
                  </p>
                  {notifications.some((n) => !n.read) && (
                    <button
                      onClick={markAllRead}
                      className="text-xs"
                      style={{ color: "var(--accent-deep)" }}
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="px-4 py-6 text-sm text-center" style={{ color: "var(--text-secondary)" }}>
                      No notifications yet
                    </p>
                  ) : (
                    notifications.slice(0, 20).map((n) => (
                      <div
                        key={n._id}
                        className="px-4 py-3 flex gap-3 items-start"
                        style={{
                          backgroundColor: n.read ? "transparent" : "var(--bg-secondary)",
                          borderBottom: "1px solid var(--border-color)",
                        }}
                      >
                        <span className="text-lg shrink-0 mt-0.5">
                          {NOTIFICATION_ICONS[n.type] || "🔔"}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs leading-snug" style={{ color: "var(--text-primary)" }}>
                            {n.text}
                          </p>
                          <p className="text-[11px] mt-1" style={{ color: "var(--text-secondary)" }}>
                            {new Date(n.createdAt).toLocaleString()}
                          </p>
                        </div>
                        {!n.read && (
                          <div
                            className="shrink-0 w-2 h-2 rounded-full mt-1.5"
                            style={{ backgroundColor: "var(--accent-deep)" }}
                          />
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <ThemeToggle />

          {onLogout && (
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-full font-medium text-white text-sm transition-opacity hover:opacity-85"
              style={{ backgroundColor: "var(--accent-deep)" }}
            >
              Log out
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

const NavItem = ({ to, icon, children }) => (
  <RouterNavLink
    to={to}
    className="flex items-center gap-2 font-medium text-sm hover:opacity-70 transition-opacity"
    style={({ isActive }) => ({
      color: isActive ? "var(--accent-deep)" : "var(--text-primary)",
    })}
  >
    <span>{icon}</span>
    <span>{children}</span>
  </RouterNavLink>
);

export default Navbar;
