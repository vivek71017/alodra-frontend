import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { useLoginRedirect } from "../useLoginRedirect";

interface PhoneOtpLoginProps {
  /** Omitted when phone/OTP is the only enabled method; provided when it's one of
   *  several. */
  onBack?: () => void;
}

/**
 * Dedicated phone+OTP login screen. Talks to the same POST /api/v1/auth/send-otp and
 * POST /api/v1/auth/verify-otp this codebase already used — existing OTP rate
 * limiting/attempt limits in AuthService are untouched. verify-otp creates a new
 * CUSTOMER account automatically if the phone number isn't registered yet (existing
 * backend behavior, not new).
 */
export function PhoneOtpLogin({ onBack }: PhoneOtpLoginProps) {
  const { sendOtp, verifyOtp } = useAuth();
  const redirect = useLoginRedirect();

  const [step, setStep] = useState<"enter-phone" | "enter-otp">("enter-phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpMessage, setOtpMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await sendOtp(phone);
      // Deliberately generic — the backend never reveals whether a phone number
      // already belongs to an account, so this message doesn't either.
      setOtpMessage("If that number is valid, a code has been sent.");
      setStep("enter-otp");
    } catch (err: any) {
      setError(err?.response?.data?.error ?? "Please enter a valid phone number");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const data = await verifyOtp(phone, otp);
      redirect(data.role);
    } catch (err: any) {
      setError(err?.response?.data?.error ?? "Invalid or expired code");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    setError(null);
    try {
      await sendOtp(phone);
      setOtpMessage("A new code is on its way.");
    } catch (err: any) {
      setError(err?.response?.data?.error ?? "Please wait before requesting another code");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {onBack && (
        <button type="button" onClick={onBack} className="text-[13px] text-muted underline self-start">
          ← Choose a different way to sign in
        </button>
      )}
      <h1 className="font-display text-3xl mb-2">Log in with phone</h1>

      {step === "enter-phone" && (
        <form onSubmit={handleSendOtp} className="flex flex-col gap-4">
          <input
            required
            type="tel"
            placeholder="Mobile number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="border border-line px-4 py-3 bg-surface"
          />
          {error && <p className="text-[13px] text-red-700">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="bg-ink text-surface py-3.5 text-[13px] uppercase tracking-wide hover:bg-moss transition-colors disabled:opacity-40"
          >
            {submitting ? "Sending..." : "Send OTP"}
          </button>
          <p className="text-[13px] text-muted">
            New here? A code is all you need — we'll set up your account automatically.
          </p>
        </form>
      )}

      {step === "enter-otp" && (
        <>
          <p className="text-[13px] text-muted -mt-2">We sent a 6-digit code to {phone}.</p>
          <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
            <input
              required
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              placeholder="OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              className="border border-line px-4 py-3 bg-surface font-mono tracking-[0.3em] text-center text-lg"
            />
            {error && <p className="text-[13px] text-red-700">{error}</p>}
            {otpMessage && !error && <p className="text-[13px] text-moss">{otpMessage}</p>}
            <button
              type="submit"
              disabled={submitting || otp.length !== 6}
              className="bg-ink text-surface py-3.5 text-[13px] uppercase tracking-wide hover:bg-moss transition-colors disabled:opacity-40"
            >
              {submitting ? "Verifying..." : "Verify & login"}
            </button>
          </form>
          <div className="flex justify-between text-[13px]">
            <button
              onClick={() => {
                setStep("enter-phone");
                setOtp("");
                setError(null);
              }}
              className="text-muted underline"
            >
              Change number
            </button>
            <button onClick={handleResendOtp} className="text-muted underline">
              Resend code
            </button>
          </div>
        </>
      )}
    </div>
  );
}
