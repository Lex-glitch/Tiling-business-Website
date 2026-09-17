import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { api, TOKEN_KEY, formatApiErrorDetail } from "@/lib/api";
import { LOGO_URL, COMPANY } from "@/lib/site";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post("/auth/login", form);
      localStorage.setItem(TOKEN_KEY, data.token);
      toast.success("Welcome back, " + data.name);
      navigate("/admin");
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-muted px-6" data-testid="admin-login-page">
      <div className="w-full max-w-md bg-white border border-brand-line p-10">
        <Link to="/" className="flex items-center gap-3 mb-8" data-testid="login-back-home">
          <img src={LOGO_URL} alt="logo" className="w-12 h-12 object-contain" />
          <div className="leading-tight">
            <p className="font-display text-lg font-semibold text-brand-navy">{COMPANY.name}</p>
            <p className="text-[10px] tracking-[0.25em] uppercase text-brand-orange">Admin</p>
          </div>
        </Link>

        <h1 className="font-display text-3xl font-semibold text-brand-navy">Sign in</h1>
        <p className="text-sm text-slate-500 mt-1">Access your dashboard to manage gallery, reviews and inquiries.</p>

        <form onSubmit={submit} className="mt-8 space-y-6" data-testid="admin-login-form">
          <div>
            <label className="text-xs tracking-[0.2em] uppercase text-slate-500">Email</label>
            <input
              type="email"
              required
              data-testid="login-email-input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full border-b-2 border-slate-300 bg-transparent py-2.5 px-0 focus:outline-none focus:border-brand-orange transition-colors text-brand-navy"
            />
          </div>
          <div>
            <label className="text-xs tracking-[0.2em] uppercase text-slate-500">Password</label>
            <input
              type="password"
              required
              data-testid="login-password-input"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full border-b-2 border-slate-300 bg-transparent py-2.5 px-0 focus:outline-none focus:border-brand-orange transition-colors text-brand-navy"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            data-testid="login-submit-btn"
            className="w-full bg-brand-orange hover:bg-brand-orange-hover disabled:opacity-60 text-white font-medium px-6 py-3.5 transition-colors"
          >
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <Link
          to="/"
          className="block mt-6 text-center text-xs tracking-[0.2em] uppercase text-slate-500 hover:text-brand-orange"
          data-testid="login-home-link"
        >
          ← Back to website
        </Link>
      </div>
    </div>
  );
}
