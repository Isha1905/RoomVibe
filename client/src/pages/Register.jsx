import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const inputStyle = {
    width: "100%",
    borderRadius: "0.75rem",
    border: "1px solid var(--border-color)",
    padding: "0.625rem 0.75rem",
    fontSize: "0.875rem",
    color: "var(--text-primary)",
    backgroundColor: "var(--bg-primary)",
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate("/room-select");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Couldn't create your account. Check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Join your roommates">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-primary)" }}>
            Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Aanya Sharma"
            style={inputStyle}
          />
        </div>

        <div>
          <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-primary)" }}>
            Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            style={inputStyle}
          />
        </div>

        <div>
          <label className="text-xs font-medium mb-1 block" style={{ color: "var(--text-primary)" }}>
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            style={inputStyle}
          />
        </div>

        {error && (
          <p
            className="text-xs rounded-lg px-3 py-2"
            style={{ color: "var(--error-text)", backgroundColor: "var(--error-bg)" }}
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="text-sm font-medium rounded-xl py-2.5 mt-1 transition-opacity hover:opacity-90 disabled:opacity-60"
          style={{ backgroundColor: "var(--accent-deep)", color: "white" }}
        >
          {submitting ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="text-center text-xs mt-6" style={{ color: "var(--text-secondary)" }}>
        Already have an account?{" "}
        <Link to="/login" className="font-medium" style={{ color: "var(--accent-deep)" }}>
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}

export default Register;
