import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useLoginRedirect } from "../useLoginRedirect";

interface EmailPasswordLoginProps {
  /** Omitted when email/password is the only enabled method; provided when it's one
   *  of several. */
  onBack?: () => void;
}

/**
 * Dedicated email+password login screen. Talks to the same POST /api/v1/auth/login
 * this codebase already used — no new API logic, existing account lockout / generic
 * error message / email-verification checks in AuthService are untouched.
 */
export function EmailPasswordLogin({ onBack }: EmailPasswordLoginProps) {
  const { login } = useAuth();
  const redirect = useLoginRedirect();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const data = await login(email, password);
      redirect(data.role);
    } catch (err: any) {
      setError(err?.response?.data?.error ?? "Invalid email or password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {onBack && (
        <button type="button" onClick={onBack} className="text-[13px] text-muted underline self-start">
          ← Choose a different way to sign in
        </button>
      )}
      <h1 className="font-display text-3xl mb-2">Log in</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          required
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border border-line px-4 py-3 bg-surface"
        />
        <input
          required
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="border border-line px-4 py-3 bg-surface"
        />
        {error && <p className="text-[13px] text-red-700">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="bg-ink text-surface py-3.5 text-[13px] uppercase tracking-wide hover:bg-moss transition-colors disabled:opacity-40"
        >
          {submitting ? "Logging in..." : "Log in"}
        </button>
      </form>

      <div className="flex flex-col gap-2">
        <p className="text-[13px] text-muted">
          <Link to="/forgot-password" className="text-moss underline">
            Forgot password?
          </Link>
        </p>
        <p className="text-[13px] text-muted">
          No account yet?{" "}
          <Link to="/register" className="text-moss underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
