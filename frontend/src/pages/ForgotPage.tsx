import { useState, FormEvent } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { usePageMeta } from "../hooks/usePageMeta";

function ForgotPage() {
  usePageMeta(
    "Forgot password | SapphireIQ RealEstate",
    "Request a password reset link for your SapphireIQ RealEstate account."
  );
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [devResetUrl, setDevResetUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setMsg("");
    setDevResetUrl("");
    setLoading(true);
    try {
      const r = await api.post("/auth/forgot-password", { email });
      setMsg(r.data.message);
      if (r.data.devResetUrl) {
        setDevResetUrl(r.data.devResetUrl);
      }
    } catch (e: any) {
      setMsg(e.response?.data?.message || "Request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-wrap">
      <div className="auth-card">
        <h1>Reset your password</h1>
        <p>Enter your email and we'll generate a secure password reset link.</p>
        <form className="stack-form" onSubmit={submit}>
          <input
            required
            type="email"
            placeholder="Email address"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
          <button className="primary-btn" type="submit" disabled={loading}>
            {loading ? "Sending…" : "Send reset link"}
          </button>
        </form>
        {msg && <p className="success" style={{ marginTop: "16px" }}>{msg}</p>}
        {devResetUrl && (
          <div className="notice" style={{ marginTop: "14px" }}>
            <strong>Local Dev Helper:</strong> SMTP is not required. You can test your password reset directly by clicking:
            <br />
            <a href={devResetUrl} style={{ color: "#1e4939", fontWeight: 700, wordBreak: "break-all" }}>
              {devResetUrl}
            </a>
          </div>
        )}
        <div className="auth-links" style={{ marginTop: "20px" }}>
          <Link to="/login">← Back to log in</Link>
        </div>
      </div>
    </main>
  );
}

export default ForgotPage;
