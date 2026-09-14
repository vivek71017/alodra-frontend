import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { api } from "../lib/api";

export function ResetPasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const emailFromState = (location.state as { email?: string } | null)?.email ?? "";

  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await api.post("/api/v1/auth/reset-password", { token, newPassword });
      setDone(true);
      setTimeout(() => navigate("/login"), 2000);
    } catch (err: any) {
      setError(err?.response?.data?.error ?? "Invalid or expired code");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <section className="max-w-sm mx-auto px-5 py-16 text-center">
        <h1 className="font-display text-2xl mb-3">Password updated</h1>
        <p className="text-[13px] text-muted">Redirecting you to login...</p>
      </section>
    );
  }

  return (
    <section className="max-w-sm mx-auto px-5 py-16">
      <h1 className="font-display text-3xl mb-2">Reset password</h1>
      <p className="text-[13px] text-muted mb-8">
        Paste the code from the email we sent {emailFromState || "you"}, and choose a new password.
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <textarea
          required
          placeholder="Reset code from your email"
          value={token}
          onChange={(e) => setToken(e.target.value.trim())}
          rows={2}
          className="border border-line px-4 py-3 bg-surface font-mono text-[12px] resize-none"
        />
        <input
          required
          type="password"
          minLength={10}
          placeholder="New password (min 10 characters)"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="border border-line px-4 py-3 bg-surface"
        />
        {error && <p className="text-[13px] text-red-700">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="bg-ink text-surface py-3.5 text-[13px] uppercase tracking-wide hover:bg-moss transition-colors disabled:opacity-40"
        >
          {submitting ? "Resetting..." : "Reset password"}
        </button>
      </form>
      <p className="text-[13px] text-muted mt-6">
        <Link to="/forgot-password" className="text-moss underline">
          Didn't get a code? Request again
        </Link>
      </p>
    </section>
  );
}
