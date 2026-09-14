import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../hooks/useAuth";

export function VerifyEmailPage() {
  const { verifyEmail, resendOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const emailFromState = (location.state as { email?: string } | null)?.email ?? "";

  const [email, setEmail] = useState(emailFromState);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await verifyEmail(email, otp);
      navigate("/", { replace: true });
    } catch (err: any) {
      setError(err?.response?.data?.error ?? "Invalid or expired code");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setResendMessage(null);
    setError(null);
    try {
      await resendOtp(email);
      setResendMessage("If that account needs verifying, a new code is on its way.");
    } catch {
      setResendMessage("If that account needs verifying, a new code is on its way.");
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="max-w-sm mx-auto px-5 py-16"
    >
      <h1 className="font-display text-3xl mb-2">Verify your email</h1>
      <p className="text-[13px] text-muted mb-8">
        We sent a 6-digit code to your email. Enter it below to activate your account.
      </p>

      <form onSubmit={handleVerify} className="flex flex-col gap-4">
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
          inputMode="numeric"
          pattern="[0-9]{6}"
          maxLength={6}
          placeholder="6-digit code"
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          className="border border-line px-4 py-3 bg-surface font-mono tracking-[0.3em] text-center text-lg"
        />
        {error && <p className="text-[13px] text-red-700">{error}</p>}
        {resendMessage && <p className="text-[13px] text-moss">{resendMessage}</p>}
        <button
          type="submit"
          disabled={submitting || otp.length !== 6}
          className="bg-ink text-surface py-3.5 text-[13px] uppercase tracking-wide hover:bg-moss transition-colors disabled:opacity-40"
        >
          {submitting ? "Verifying..." : "Verify & continue"}
        </button>
      </form>

      <button onClick={handleResend} className="text-[13px] text-muted underline mt-6">
        Didn't get a code? Resend
      </button>
    </motion.section>
  );
}
