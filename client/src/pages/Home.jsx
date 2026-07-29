import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { MascotIcon } from "../components/MascotIcon";

function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      navigate("/room-select");
    }
  }, [user, navigate]);

  if (user) {
    // Already redirecting via the effect above — render nothing in the meantime
    return null;
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ backgroundColor: 'var(--bg-primary)' }}
    >
      {/* Header Section */}
      <div className="text-center mb-12">
        <MascotIcon type="vibe" size="xl" />
        <h1
          className="text-5xl md:text-6xl font-bold mt-6 mb-4"
          style={{
            background: 'linear-gradient(135deg, var(--accent-pink), var(--accent-lavender))',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          RoomVibe
        </h1>
        <p className="text-xl" style={{ color: 'var(--text-secondary)' }}>
          Shared living, simplified. Track expenses, manage chores, build trust.
        </p>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12 max-w-2xl">
        <Feature icon="💰" title="Smart Expenses" desc="Split costs fairly, auto-settle debts" />
        <Feature icon="🧹" title="Chore Tracker" desc="Assign tasks, build responsibility" />
        <Feature icon="📸" title="Snap Stories" desc="24h photo feed of room moments" />
        <Feature icon="🎵" title="Room Song" desc="Set a vibe that plays for 24h" />
        <Feature icon="📊" title="Trust Scores" desc="Reliability metrics from payment history" />
        <Feature icon="👥" title="Team Spirit" desc="Invite roommates, manage groups" />
      </div>

      {/* CTA Buttons */}
      <div className="flex gap-6 flex-col sm:flex-row">
        <button
          onClick={() => navigate('/login')}
          className="px-8 py-4 rounded-full font-semibold text-white text-lg hover:opacity-90 transition shadow-md"
          style={{ backgroundColor: 'var(--accent-deep)' }}
        >
          Login
        </button>
        <button
          onClick={() => navigate('/register')}
          className="px-8 py-4 rounded-full font-semibold text-lg hover:opacity-90 transition border-2"
          style={{
            borderColor: 'var(--accent-deep)',
            color: 'var(--accent-deep)',
            backgroundColor: 'var(--bg-card)',
          }}
        >
          Sign Up
        </button>
      </div>

      {/* Footer */}
      <div className="mt-16 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
        <p>Manage shared spaces. Build lasting trust. Have fun.</p>
      </div>
    </div>
  );
}

function Feature({ icon, title, desc }) {
  return (
    <div
      className="p-6 rounded-lg"
      style={{
        backgroundColor: 'var(--bg-secondary)',
        border: '2px solid var(--border-color)',
      }}
    >
      <span className="text-4xl">{icon}</span>
      <h3 className="font-bold text-lg mt-3" style={{ color: 'var(--text-primary)' }}>
        {title}
      </h3>
      <p className="text-sm mt-2" style={{ color: 'var(--text-secondary)' }}>
        {desc}
      </p>
    </div>
  );
}

export default Home;
