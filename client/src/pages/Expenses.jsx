import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useRoom } from "../context/RoomContext";
import Navbar from "../components/Navbar";
import { SectionHeader, MascotIcon } from "../components/MascotIcon";
import DebtGraph from "../components/DebtGraph";
import DebtGraphVisual from "../components/DebtGraphVisual";
import api from "../api/axios";

const CATEGORIES = [
  { value: "rent", label: "Rent", icon: "🏠" },
  { value: "electricity", label: "Electricity", icon: "💡" },
  { value: "groceries", label: "Groceries", icon: "🛒" },
  { value: "cleaning", label: "Cleaning", icon: "🧼" },
  { value: "wifi", label: "Wifi", icon: "📶" },
  { value: "other", label: "Other", icon: "📦" },
];

function Expenses() {
  const { user, logout } = useAuth();
  // RequireRoom guarantees `room` exists before this page renders. That
  // object comes from a populate("room") on the user — it does NOT
  // deep-populate room.members into full user objects, so we still fetch
  // /rooms/:roomId here once for the member list the split-picker needs.
  const { room: roomSummary } = useRoom();

  const [room, setRoom] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [graphData, setGraphData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState(null);
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("other");
  const [splitAmong, setSplitAmong] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (roomSummary) loadEverything();
  }, [roomSummary]);

  const loadEverything = async () => {
    setLoading(true);
    setError("");
    try {
      const detailsRes = await api.get(`/rooms/${roomSummary._id}`);
      setRoom(detailsRes.data.room);
      setSplitAmong(detailsRes.data.room.members.map((m) => m._id));

      await Promise.all([fetchExpenses(roomSummary._id), fetchGraphData(roomSummary._id)]);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load room data");
    } finally {
      setLoading(false);
    }
  };

  const fetchExpenses = async (roomId) => {
    try {
      const res = await api.get(`/rooms/${roomId}/expenses`);
      setExpenses(res.data.expenses || []);
    } catch (err) {
      console.error("Failed to fetch expenses:", err);
    }
  };

  const fetchGraphData = async (roomId) => {
    try {
      const res = await api.get(`/rooms/${roomId}/expenses/settlements/all`);
      setGraphData(res.data.graphData);
    } catch (err) {
      console.error("Failed to fetch settlement graph:", err);
    }
  };

  const toggleSplitMember = (memberId) => {
    setSplitAmong((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
  };

  const handleSubmitExpense = async (e) => {
    e.preventDefault();
    setError("");

    if (!description.trim() || !amount || Number(amount) <= 0) {
      setError("Enter a description and a valid amount");
      return;
    }
    if (splitAmong.length === 0) {
      setError("Select at least one person to split this with");
      return;
    }

    setSubmitting(true);
    try {
      const payload = { description, amount: Number(amount), category, splitAmong };

      if (editingExpenseId) {
        await api.patch(`/rooms/${room._id}/expenses/${editingExpenseId}`, payload);
      } else {
        await api.post(`/rooms/${room._id}/expenses`, payload);
      }

      resetForm();
      await Promise.all([fetchExpenses(room._id), fetchGraphData(room._id)]);
    } catch (err) {
      setError(
        err.response?.data?.error ||
          `Failed to ${editingExpenseId ? "update" : "add"} expense`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartEdit = (expense) => {
    setEditingExpenseId(expense._id);
    setDescription(expense.description);
    setAmount(String(expense.amount));
    setCategory(expense.category || "other");
    setSplitAmong(expense.splits.map((s) => s.user._id || s.user));
    setShowForm(true);
    setError("");
    // Scroll the form into view since the list can be long
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setEditingExpenseId(null);
    setDescription("");
    setAmount("");
    setCategory("other");
    setSplitAmong(room ? room.members.map((m) => m._id) : []);
    setShowForm(false);
  };

  const handleDeleteExpense = async (expenseId) => {
    try {
      await api.delete(`/rooms/${room._id}/expenses/${expenseId}`);
      await Promise.all([fetchExpenses(room._id), fetchGraphData(room._id)]);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to delete expense");
    }
  };

  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);

  const peopleInvolved = graphData
    ? [...new Set([...graphData.rawDebts.flatMap((d) => [d.from, d.to])])]
    : [];

  return (
    <div style={{ backgroundColor: "var(--bg-primary)", minHeight: "100vh" }}>
      <Navbar onLogout={logout} />

      <div className="max-w-5xl mx-auto px-6 py-10">
        <SectionHeader
          title="Expenses"
          mascot="money"
          description={room ? room.name : "Split costs, settle smart"}
          action={
            room && (
              <button
                onClick={() => (showForm ? resetForm() : setShowForm(true))}
                className="px-4 py-2 rounded-full font-medium text-sm text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: "var(--accent-deep)" }}
              >
                {showForm ? "Cancel" : "+ Add expense"}
              </button>
            )
          }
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
        ) : !room ? (
          <div className="text-center py-12">
            <MascotIcon type="team" size="lg" />
            <p className="mt-4" style={{ color: "var(--text-secondary)" }}>
              Join a room first to start tracking expenses.
            </p>
          </div>
        ) : (
          <>
            {showForm && (
              <form
                onSubmit={handleSubmitExpense}
                className="p-5 rounded-2xl mb-8 space-y-4"
                style={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border-color)" }}
              >
                <h4 className="font-display text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                  {editingExpenseId ? "Edit expense" : "New expense"}
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-primary)" }}>
                      Description
                    </label>
                    <input
                      type="text"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Electricity bill"
                      className="w-full px-3 py-2.5 rounded-xl text-sm"
                      style={{ border: "1px solid var(--border-color)", backgroundColor: "var(--bg-primary)", color: "var(--text-primary)" }}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-primary)" }}>
                      Amount (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="1250"
                      className="w-full px-3 py-2.5 rounded-xl text-sm"
                      style={{ border: "1px solid var(--border-color)", backgroundColor: "var(--bg-primary)", color: "var(--text-primary)" }}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium mb-2 block" style={{ color: "var(--text-primary)" }}>
                    Category
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((c) => (
                      <button
                        type="button"
                        key={c.value}
                        onClick={() => setCategory(c.value)}
                        className="px-3 py-1.5 rounded-full text-xs font-medium transition-opacity"
                        style={{
                          backgroundColor: category === c.value ? "var(--accent-deep)" : "var(--bg-primary)",
                          color: category === c.value ? "white" : "var(--text-primary)",
                          border: "1px solid var(--border-color)",
                        }}
                      >
                        {c.icon} {c.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium mb-2 block" style={{ color: "var(--text-primary)" }}>
                    Split among
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {room.members.map((m) => (
                      <button
                        type="button"
                        key={m._id}
                        onClick={() => toggleSplitMember(m._id)}
                        className="px-3 py-1.5 rounded-full text-xs font-medium transition-opacity"
                        style={{
                          backgroundColor: splitAmong.includes(m._id) ? "var(--color-candy-lavender-deep)" : "var(--bg-primary)",
                          color: splitAmong.includes(m._id) ? "white" : "var(--text-primary)",
                          border: "1px solid var(--border-color)",
                        }}
                      >
                        {m.name}
                      </button>
                    ))}
                  </div>
                  {amount && splitAmong.length > 0 && (
                    <p className="text-xs mt-2" style={{ color: "var(--text-secondary)" }}>
                      ₹{(Number(amount) / splitAmong.length).toFixed(2)} per person
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 rounded-xl font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                  style={{ backgroundColor: "var(--accent-deep)" }}
                >
                  {submitting
                    ? editingExpenseId
                      ? "Saving…"
                      : "Adding…"
                    : editingExpenseId
                    ? "Save changes"
                    : "Add expense"}
                </button>
              </form>
            )}

            <div className="grid grid-cols-3 gap-3 mb-8">
              <div className="p-4 rounded-2xl text-center" style={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border-color)" }}>
                <p className="text-xl font-display font-medium" style={{ color: "var(--text-primary)" }}>
                  ₹{totalSpent.toFixed(0)}
                </p>
                <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>Total spent</p>
              </div>
              <div className="p-4 rounded-2xl text-center" style={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border-color)" }}>
                <p className="text-xl font-display font-medium" style={{ color: "var(--text-primary)" }}>
                  {expenses.length}
                </p>
                <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>Expenses logged</p>
              </div>
              <div className="p-4 rounded-2xl text-center" style={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border-color)" }}>
                <p className="text-xl font-display font-medium" style={{ color: "var(--text-primary)" }}>
                  {room.members.length}
                </p>
                <p className="text-xs mt-1" style={{ color: "var(--text-secondary)" }}>Roommates</p>
              </div>
            </div>

            <h3 className="font-display text-base font-medium mb-3" style={{ color: "var(--text-primary)" }}>
              All expenses
            </h3>
            <div
              className="rounded-2xl divide-y mb-10"
              style={{ backgroundColor: "var(--bg-card)", border: "1px solid var(--border-color)" }}
            >
              {expenses.length === 0 ? (
                <p className="p-5 text-sm text-center" style={{ color: "var(--text-secondary)" }}>
                  No expenses yet — add the first one above.
                </p>
              ) : (
                expenses.map((exp) => {
                  const cat = CATEGORIES.find((c) => c.value === exp.category) || CATEGORIES[5];
                  return (
                    <div key={exp._id} className="flex items-center justify-between px-4 py-3" style={{ borderColor: "var(--border-color)" }}>
                      <div className="flex items-center gap-3">
                        <span className="text-lg">{cat.icon}</span>
                        <div>
                          <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                            {exp.description}
                          </p>
                          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                            Paid by {exp.paidBy?.name || "Someone"} · split {exp.splits?.length || 0} ways
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                          ₹{exp.amount.toFixed(0)}
                        </p>
                        <button
                          onClick={() => handleStartEdit(exp)}
                          className="text-xs px-1.5"
                          style={{ color: "var(--accent-deep)" }}
                          title="Edit this expense"
                        >
                          ✎
                        </button>
                        <button
                          onClick={() => handleDeleteExpense(exp._id)}
                          className="text-xs px-1.5"
                          style={{ color: "var(--error-text)" }}
                          title="Delete this expense"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <h3 className="font-display text-base font-medium mb-3" style={{ color: "var(--text-primary)" }}>
              Debt simplification graph
            </h3>
            <p className="text-xs mb-4" style={{ color: "var(--text-secondary)" }}>
              Every individual debt, netted down to the minimum number of payments needed to settle the room.
            </p>
            {graphData && (
              <div className="mb-8">
                <DebtGraphVisual
                  rawDebts={graphData.rawDebts}
                  simplifiedDebts={graphData.simplifiedDebts}
                  people={peopleInvolved}
                />
              </div>
            )}

            <h3 className="font-display text-base font-medium mb-3" style={{ color: "var(--text-primary)" }}>
              Settlement plan
            </h3>
            <DebtGraph roomId={room._id} currentUserId={user?.id} />
          </>
        )}
      </div>
    </div>
  );
}

export default Expenses;
