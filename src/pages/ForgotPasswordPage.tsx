import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/api/v1/auth/forgot-password", { email });
    } finally {
      // Same response whether or not the account exists (see AuthService) — the UI
      // can't distinguish either, and shouldn't try to.
      setSubmitting(false);
      setSubmitted(true);
    }
  };

  if (submitted) {
    return (
      <section className="max-w-sm mx-auto px-5 py-16 text-center">
        <h1 className="font-display text-2xl mb-3">Check your email</h1>
        <p className="text-[13px] text-muted mb-8">
          If an account exists for {email}, a reset code is on its way.
        </p>
        <button
          onClick={() => navigate("/reset-password", { state: { email } })}
          className="bg-ink text-surface px-6 py-3 text-[13px] uppercase tracking-wide hover:bg-moss transition-colors"
        >
          I have my code
        </button>
      </section>
    );
  }

  return (
    <section className="max-w-sm mx-auto px-5 py-16">
      <h1 className="font-display text-3xl mb-2">Forgot password</h1>
      <p className="text-[13px] text-muted mb-8">Enter your email and we'll send you a reset code.</p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          required
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border border-line px-4 py-3 bg-surface"
        />
        <button
          type="submit"
          disabled={submitting}
          className="bg-ink text-surface py-3.5 text-[13px] uppercase tracking-wide hover:bg-moss transition-colors disabled:opacity-40"
        >
          {submitting ? "Sending..." : "Send reset code"}
        </button>
      </form>
      <p className="text-[13px] text-muted mt-6">
        <Link to="/login" className="text-moss underline">
          Back to login
        </Link>
      </p>
    </section>
  );
}
