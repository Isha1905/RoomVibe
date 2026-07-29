import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useRoom } from "../context/RoomContext";
import Navbar from "../components/Navbar";
import { SectionHeader } from "../components/MascotIcon";
import api from "../api/axios";

function trustAccent(score) {
  if (score >= 80) return "var(--color-candy-lavender-deep)";
  if (score >= 60) return "#B8860B";
  return "var(--error-text)";
}

function initialsOf(name = "") {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function Dashboard() {
  const { user, logout } = useAuth();
  // RequireRoom (wrapping this route in App.jsx) guarantees `room` is set
  // before this page renders, so no "not in a room" branch is needed here.
  const { room } = useRoom();

  const [trustScores, setTrustScores] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (room) loadDashboardData();
  }, [room]);

  const loadDashboardData = async () => {
    setLoading(true);
    setError("");
    try {
      const [trustRes, expensesRes, settlementsRes] = await Promise.all([
        api.get(`/users/room/${room._id}/trust-scores`),
        api.get(`/rooms/${room._id}/expenses`),
        api.get(`/rooms/${room._id}/expenses/settlements/all`),
      ]);

      setTrustScores(trustRes.data.trustScores || []);
      setExpenses((expensesRes.data.expenses || []).slice(0, 5));
      setSettlements(settlementsRes.data.settlements || []);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
  const youOwe = settlements
    .filter((s) => s.from?._id === user?.id && s.status !== "paid")
    .reduce((sum, s) => sum + s.amount, 0);
  const owedToYou = settlements
    .filter((s) => s.to?._id === user?.id && s.status !== "paid")
    .reduce((sum, s) => sum + s.amount, 0);

  const myTrustScore = trustScores.find((t) => t.user._id === user?.id)?.trustScore ?? user?.trustScore ?? 75;

  return (
    <div style={{ backgroundColor: "var(--bg-primary)", minHeight: "100vh" }}>
      <Navbar onLogout={logout} />

      <div className="max-w-5xl mx-auto px-6 py-10">
        <SectionHeader
          title={`Welcome, ${user?.name?.split(" ")[0] || "there"}!`}
          mascot="vibe"
          description={room?.name}
        />

        {error && (
          <div
            className="p-4 rounded-xl mb-6 text-sm font-medium"
            style={{ backgroundColor: "var(--error-bg)", color: "var(--error-text)" }}
          >
            {error}
          </div>
        )}

        {loading ? (
          <p style={{ color: "var(--text-secondary)" }}>Loading…</p>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
              <StatCard label="Total spent" value={`₹${totalSpent.toFixed(0)}`} />
              <StatCard label="You owe" value={`₹${youOwe.toFixed(0)}`} accent="var(--error-text)" />
              <StatCard label="Owed to you" value={`₹${owedToYou.toFixed(0)}`} accent="var(--color-candy-lavender-deep)" />
              <StatCard label="Your trust score" value={myTrustScore} accent="var(--color-candy-lavender-deep)" />
            </div>

            <h3 className="font-display text-base font-medium mb-3" style={{ color: "var(--text-primary)" }}>
              Roommates &amp; trust score
            </h3>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 mb-10">
              {trustScores.map((t) => {
                const accent = trustAccent(t.trustScore);
                return (
                  <div
                    key={t.user._id}
                    className="rounded-2xl p-3 text-center"
                    style={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border-color)" }}
                  >
                    <div
                      className="w-9 h-9 rounded-full mx-auto mb-1.5 flex items-center justify-center text-xs font-medium"
                      style={{ backgroundColor: "var(--color-candy-pink)", color: "var(--color-candy-text)" }}
                    >
                      {initialsOf(t.user.name)}
                    </div>
                    <p className="text-xs font-medium" style={{ color: "var(--text-primary)" }}>
                      {t.user.name}
                    </p>
                    <p className="text-[11px] mt-0.5 font-medium" style={{ color: accent }}>
                      Trust {t.trustScore}
                    </p>
                  </div>
                );
              })}
            </div>

            <h3 className="font-display text-base font-medium mb-3" style={{ color: "var(--text-primary)" }}>
              Recent expenses
            </h3>
            <div
              className="rounded-2xl divide-y"
              style={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border-color)" }}
            >
              {expenses.length === 0 ? (
                <p className="p-5 text-sm text-center" style={{ color: "var(--text-secondary)" }}>
                  No expenses logged yet.
                </p>
              ) : (
                expenses.map((exp) => (
                  <div key={exp._id} className="flex items-center justify-between px-4 py-3" style={{ borderColor: "var(--border-color)" }}>
                    <div>
                      <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                        {exp.description}
                      </p>
                      <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                        Paid by {exp.paidBy?.name || "Someone"} · split {exp.splits?.length || 0} ways
                      </p>
                    </div>
                    <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                      ₹{exp.amount.toFixed(0)}
                    </p>
                  </div>
                ))
              )}
            </div>

            <p className="text-center text-xs mt-8">
              <a href="/expenses" style={{ color: "var(--accent-deep)" }}>
                View all expenses & the settlement graph →
              </a>
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, accent = "var(--text-primary)" }) {
  return (
    <div
      className="rounded-2xl p-4"
      style={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border-color)" }}
    >
      <p className="text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
        {label}
      </p>
      <p className="text-xl font-display font-medium" style={{ color: accent }}>
        {value}
      </p>
    </div>
  );
}

export default Dashboard;
