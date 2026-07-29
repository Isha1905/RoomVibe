/**
 * Shared visual shell for Login and Register — keeps branding, background,
 * and the card consistent without duplicating markup in both pages.
 * Uses CSS custom properties (var(--bg-primary) etc.) so it respects
 * whichever theme (light/dark/neon) is currently active.
 */
function AuthLayout({ title, subtitle, children }) {
  return (
    <div
      className="min-h-screen flex items-center justify-center px-6"
      style={{ backgroundColor: "var(--bg-primary)" }}
    >
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center text-2xl mb-3"
            style={{ backgroundColor: "var(--accent-pink)" }}
          >
            🏠
          </div>
          <h1 className="font-display text-2xl font-medium" style={{ color: "var(--text-primary)" }}>
            RoomVibe
          </h1>
          <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
            shared expenses · chores · trust score · room vibes
          </p>
        </div>

        <div
          className="rounded-2xl px-7 py-8 shadow-sm"
          style={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border-color)" }}
        >
          <h2 className="font-display text-lg font-medium mb-1" style={{ color: "var(--text-primary)" }}>
            {title}
          </h2>
          {subtitle && (
            <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
              {subtitle}
            </p>
          )}
          {!subtitle && <div className="mb-6" />}
          {children}
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
