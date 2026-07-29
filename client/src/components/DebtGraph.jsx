import { useEffect, useState } from "react";
import api from "../api/axios";

/**
 * Visualizes the debt-simplification result and the settlement plan with
 * two-way acknowledgement: the payer ("from") marks "I paid", the
 * receiver ("to") marks "I received it". Only once both are checked does
 * a settlement become "paid", at which point the algorithm treats that
 * amount as settled when recomputing future plans.
 *
 * Expects the backend shape from GET /rooms/:roomId/expenses/settlements/all:
 *   graphData: {
 *     rawDebts: [{from, to, amount}, ...],
 *     simplifiedDebts: [{from, to, amount}, ...],
 *     rawTransactionCount, simplifiedTransactionCount, transactionsSaved
 *   }
 *   settlements: [{_id, from: {_id, name}, to: {_id, name}, amount, status,
 *                  payerConfirmedAt, receiverConfirmedAt}, ...]
 */
export function DebtGraph({ roomId, currentUserId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [confirmingId, setConfirmingId] = useState(null);

  useEffect(() => {
    if (!roomId) return;
    fetchSettlements();
  }, [roomId]);

  const fetchSettlements = async () => {
    try {
      const res = await api.get(`/rooms/${roomId}/expenses/settlements/all`);
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load settlement data");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmPaid = async (settlementId) => {
    setActionError("");
    setConfirmingId(settlementId);
    try {
      await api.post(`/rooms/${roomId}/expenses/settlements/${settlementId}/confirm-paid`);
      await fetchSettlements();
    } catch (err) {
      setActionError(err.response?.data?.error || "Failed to confirm payment");
    } finally {
      setConfirmingId(null);
    }
  };

  const handleConfirmReceived = async (settlementId) => {
    setActionError("");
    setConfirmingId(settlementId);
    try {
      await api.post(`/rooms/${roomId}/expenses/settlements/${settlementId}/confirm-received`);
      await fetchSettlements();
    } catch (err) {
      setActionError(err.response?.data?.error || "Failed to confirm receipt");
    } finally {
      setConfirmingId(null);
    }
  };

  if (loading) return <p style={{ color: "var(--text-secondary)" }}>Loading settlement plan…</p>;
  if (error) return <p style={{ color: "#D9534F" }}>{error}</p>;
  if (!data) return null;

  const graph = data.graphData || {};
  const rawCount = graph.rawTransactionCount ?? 0;
  const simplifiedCount = graph.simplifiedTransactionCount ?? 0;
  const saved = graph.transactionsSaved ?? Math.max(rawCount - simplifiedCount, 0);

  const settlementPlan = data.settlements || [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Raw debts" value={rawCount} accentVar="--accent-pink" />
        <StatCard label="Transactions needed" value={simplifiedCount} accentVar="--accent-lavender" />
        <StatCard label="Transactions saved" value={saved} accentVar="--accent-deep" />
      </div>

      <div
        className="p-5 rounded-2xl"
        style={{ backgroundColor: "var(--bg-secondary)", border: "1px solid var(--border-color)" }}
      >
        <h4 className="font-display text-base font-medium mb-1" style={{ color: "var(--text-primary)" }}>
          Settlement plan
        </h4>
        <p className="text-xs mb-4" style={{ color: "var(--text-secondary)" }}>
          Settling needs both sides — the payer marks it paid, then the receiver confirms.
        </p>

        {actionError && (
          <p
            className="text-xs rounded-lg px-3 py-2 mb-3"
            style={{ backgroundColor: "var(--error-bg)", color: "var(--error-text)" }}
          >
            {actionError}
          </p>
        )}

        {settlementPlan.length === 0 ? (
          <p style={{ color: "var(--text-secondary)" }}>Everyone is settled up! ✨</p>
        ) : (
          <div className="space-y-2">
            {settlementPlan.map((s) => {
              const isPayer = s.from?._id === currentUserId;
              const isReceiver = s.to?._id === currentUserId;
              const payerDone = Boolean(s.payerConfirmedAt);
              const receiverDone = Boolean(s.receiverConfirmedAt);
              const isPaid = s.status === "paid";
              const busy = confirmingId === s._id;

              return (
                <div
                  key={s._id}
                  className="p-3 rounded-xl"
                  style={{ backgroundColor: "var(--bg-card)" }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <p style={{ color: "var(--text-primary)" }}>
                      <span className="font-medium">{s.from?.name || "Someone"}</span>
                      <span style={{ color: "var(--text-secondary)" }}> pays </span>
                      <span className="font-medium">{s.to?.name || "someone"}</span>
                    </p>
                    <div className="flex items-center gap-3">
                      <p className="font-medium" style={{ color: "var(--accent-deep)" }}>
                        ₹{s.amount.toFixed(2)}
                      </p>
                      <span
                        className="text-[11px] px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: isPaid ? "#DCF5E8" : "var(--accent-pink)",
                          color: isPaid ? "#1F8A4C" : "var(--text-primary)",
                        }}
                      >
                        {isPaid ? "paid" : s.status === "awaiting_confirmation" ? "1 of 2 confirmed" : "pending"}
                      </span>
                    </div>
                  </div>

                  {!isPaid && (
                    <div className="flex items-center gap-4 text-xs mt-2 pt-2" style={{ borderTop: "1px solid var(--border-color)" }}>
                      {/* Payer's checkbox */}
                      <label
                        className="flex items-center gap-1.5"
                        style={{
                          color: payerDone ? "var(--accent-deep)" : "var(--text-secondary)",
                          cursor: isPayer && !payerDone && !busy ? "pointer" : "default",
                          opacity: isPayer || payerDone ? 1 : 0.5,
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={payerDone}
                          disabled={!isPayer || payerDone || busy}
                          onChange={() => handleConfirmPaid(s._id)}
                        />
                        {payerDone ? `${s.from?.name} marked paid` : "Payer: I paid this"}
                      </label>

                      {/* Receiver's checkbox */}
                      <label
                        className="flex items-center gap-1.5"
                        style={{
                          color: receiverDone ? "var(--accent-deep)" : "var(--text-secondary)",
                          cursor: isReceiver && !receiverDone && !busy ? "pointer" : "default",
                          opacity: isReceiver || receiverDone ? 1 : 0.5,
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={receiverDone}
                          disabled={!isReceiver || receiverDone || busy}
                          onChange={() => handleConfirmReceived(s._id)}
                        />
                        {receiverDone ? `${s.to?.name} confirmed receipt` : "Receiver: I received this"}
                      </label>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, accentVar }) {
  return (
    <div
      className="p-4 rounded-2xl text-center"
      style={{ backgroundColor: "var(--bg-secondary)", border: `2px solid var(${accentVar})` }}
    >
      <p className="text-2xl font-display font-medium" style={{ color: `var(${accentVar})` }}>
        {value}
      </p>
      <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>
        {label}
      </p>
    </div>
  );
}

export default DebtGraph;
