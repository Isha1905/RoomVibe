import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthLayout from "../components/AuthLayout";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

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
    setSubmitting(true);

    try {
      await login(email, password);
      navigate("/room-select");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Couldn't log in. Check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to your room">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
            placeholder="••••••••"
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
          {submitting ? "Logging in…" : "Log in"}
        </button>
      </form>

      <p className="text-center text-xs mt-6" style={{ color: "var(--text-secondary)" }}>
        New to RoomVibe?{" "}
        <Link to="/register" className="font-medium" style={{ color: "var(--accent-deep)" }}>
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}

export default Login;
