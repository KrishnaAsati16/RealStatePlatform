import { useState, FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { usePageMeta } from "../hooks/usePageMeta";

function AuthPage({ mode }: { mode: "login" | "register" }) {
  usePageMeta(
    mode === "login" ? "Log in | SapphireIQ RealEstate" : "Create account | SapphireIQ RealEstate",
    mode === "login"
      ? "Log in to your SapphireIQ RealEstate account to manage your property listings and viewings."
      : "Create a SapphireIQ RealEstate account to list properties and manage client viewing appointments."
  );
  const { login } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const r = await api.post(`/auth/${mode}`, form);
      login(r.data.token, r.data.user);
      nav("/dashboard");
    } catch (e: any) {
      setErr(e.response?.data?.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-wrap">
      <div className="auth-card">
        <div className="eyebrow dark">WELCOME TO SAPPHIRE ESTATE</div>
        <h1>{mode === "login" ? "Good to see you." : <>Wel<em>come.</em></>}</h1>
        <p>
          {mode === "login"
            ? "Log in to manage your listings and property viewings."
            : "Create an account to list properties and manage client appointments."}
        </p>
        <form className="stack-form" onSubmit={submit}>
          {mode === "register" && (
            <input
              required
              placeholder="Full name"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
            />
          )}
          <input
            required
            type="email"
            placeholder="Email address"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
          />
          <input
            required
            minLength={8}
            type="password"
            placeholder="Password (at least 8 characters)"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
          />
          {err && <small className="error">{err}</small>}
          <button className="primary-btn" type="submit" disabled={loading}>
            {loading ? "Processing…" : mode === "login" ? "Log in" : "Create account"}{" "}
            <ArrowRight size={16} />
          </button>
        </form>
        <div className="auth-links">
          {mode === "login" ? (
            <>
              <Link to="/forgot-password">Forgot password?</Link>
              <span>New here? <Link to="/register">Create an account</Link></span>
            </>
          ) : (
            <span>Already registered? <Link to="/login">Log in</Link></span>
          )}
        </div>
      </div>
    </main>
  );
}

export default AuthPage;
