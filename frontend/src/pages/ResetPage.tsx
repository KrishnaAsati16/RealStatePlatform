import { useState, FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { usePageMeta } from "../hooks/usePageMeta";

function ResetPage() {
  usePageMeta(
    "Reset password | SapphireIQ RealEstate",
    "Set a new password for your SapphireIQ RealEstate account.",
    true
  );
  const { token } = useParams();
  const nav = useNavigate();
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setMsg("");
    setErr("");
    setLoading(true);
    try {
      const r = await api.post(`/auth/reset-password/${token}`, { password });
      setMsg(r.data.message || "Password updated successfully!");
      setTimeout(() => nav("/login"), 2000);
    } catch (e: any) {
      setErr(e.response?.data?.message || "Reset link is invalid or expired.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-wrap">
      <div className="auth-card">
        <h1>Choose a new password</h1>
        <p>Please enter your new password (minimum 8 characters).</p>
        <form className="stack-form" onSubmit={submit}>
          <input
            required
            minLength={8}
            type="password"
            placeholder="New password (8+ characters)"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
          {err && <small className="error">{err}</small>}
          <button className="primary-btn" type="submit" disabled={loading}>
            {loading ? "Updating…" : "Update password"}
          </button>
        </form>
        {msg && <p className="success" style={{ marginTop: "16px" }}>{msg} Redirecting to login…</p>}
      </div>
    </main>
  );
}

export default ResetPage;
