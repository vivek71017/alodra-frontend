import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth, useAuthMethods } from "../hooks/useAuth";
import { GoogleSignInButton } from "../components/GoogleSignInButton";
import { useLoginRedirect } from "../auth/useLoginRedirect";

type RegisterMode = "options" | "email";

export function RegisterPage() {
  const { register, googleLogin } = useAuth();

  const {
    data: methods,
    isLoading: methodsLoading,
    isError: methodsError,
  } = useAuthMethods();

  const navigate = useNavigate();
  const redirect = useLoginRedirect();

  const [mode, setMode] = useState<RegisterMode>("options");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  /**
   * EMAIL REGISTRATION
   *
   * After registration the backend sends an email OTP.
   */
  const handleEmailRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    setError(null);
    setSubmitting(true);

    try {
      await register(
        firstName,
        lastName,
        email,
        password
      );

      navigate("/verify-email", {
        state: {
          email: email.trim(),
        },
        replace: true,
      });
    } catch (err: any) {
      setError(
        err?.response?.data?.error ??
          "Could not create your account"
      );
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * GOOGLE REGISTRATION
   *
   * There is intentionally no separate googleRegister() API.
   *
   * POST /api/v1/auth/google handles both:
   *
   * - existing Google user -> login
   * - existing email user -> link Google
   * - new Google user -> create CUSTOMER account
   */
  const handleGoogleCredential = async (idToken: string) => {
    setError(null);
    setGoogleSubmitting(true);

    try {
      const data = await googleLogin(idToken);

      redirect(data.role);
    } catch (err: any) {
      setError(
        err?.response?.data?.error ??
          "Could not create your account with Google"
      );
    } finally {
      setGoogleSubmitting(false);
    }
  };

  /**
   * Loading state
   */
  if (methodsLoading) {
    return (
      <section className="max-w-sm mx-auto px-5 py-16">
        <p className="text-[13px] text-muted">
          Loading...
        </p>
      </section>
    );
  }

  /**
   * If auth-method settings cannot be loaded.
   */
  if (methodsError || !methods) {
    return (
      <section className="max-w-sm mx-auto px-5 py-16">
        <h1 className="font-display text-3xl mb-3">
          Create an account
        </h1>

        <p className="text-[13px] text-red-700">
          We couldn't load the available signup methods.
          Please try again.
        </p>
      </section>
    );
  }

  const googleEnabled = methods.google;
  const emailEnabled = methods.emailPassword;

  /**
   * Nothing enabled.
   */
  if (!googleEnabled && !emailEnabled) {
    return (
      <section className="max-w-sm mx-auto px-5 py-16">
        <h1 className="font-display text-3xl mb-3">
          Create an account
        </h1>

        <p className="text-[13px] text-red-700">
          Account creation is currently unavailable.
          Please contact support.
        </p>

        <p className="text-[13px] text-muted mt-6">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-moss underline"
          >
            Log in
          </Link>
        </p>
      </section>
    );
  }

  /**
   * EMAIL FORM
   */
  if (mode === "email") {
    return (
      <section className="max-w-sm mx-auto px-5 py-16">
        <button
          type="button"
          onClick={() => {
            setError(null);
            setMode("options");
          }}
          className="text-[13px] text-muted underline mb-6"
        >
          ← Back to signup options
        </button>

        <h1 className="font-display text-3xl mb-2">
          Create an account
        </h1>

        <p className="text-[13px] text-muted mb-8">
          Create your Alodra account with your email
          address.
        </p>

        <form
          onSubmit={handleEmailRegister}
          className="flex flex-col gap-4"
        >
          <input
            required
            type="text"
            minLength={2}
            maxLength={100}
            placeholder="First name"
            value={firstName}
            onChange={(e) =>
              setFirstName(e.target.value)
            }
            autoComplete="given-name"
            className="border border-line px-4 py-3 bg-surface outline-none focus:border-ink transition-colors"
          />

          <input
            required
            type="text"
            minLength={2}
            maxLength={100}
            placeholder="Last name"
            value={lastName}
            onChange={(e) =>
              setLastName(e.target.value)
            }
            autoComplete="family-name"
            className="border border-line px-4 py-3 bg-surface outline-none focus:border-ink transition-colors"
          />

          <input
            required
            type="email"
            maxLength={254}
            placeholder="Email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            autoComplete="email"
            className="border border-line px-4 py-3 bg-surface outline-none focus:border-ink transition-colors"
          />

          <input
            required
            type="password"
            minLength={10}
            maxLength={72}
            placeholder="Password (min 10 characters)"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            autoComplete="new-password"
            className="border border-line px-4 py-3 bg-surface outline-none focus:border-ink transition-colors"
          />

          {error && (
            <p className="text-[13px] text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="bg-ink text-surface py-3.5 text-[13px] uppercase tracking-wide hover:bg-moss transition-colors disabled:opacity-40"
          >
            {submitting
              ? "Creating account..."
              : "Create account"}
          </button>
        </form>

        <p className="text-[13px] text-muted mt-6">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-moss underline"
          >
            Log in
          </Link>
        </p>
      </section>
    );
  }

  /**
   * SIGNUP OPTIONS
   */
  return (
    <section className="max-w-sm mx-auto px-5 py-16">
      <div className="text-center mb-8">
        <h1 className="font-display text-3xl mb-2">
          Create your account
        </h1>

        <p className="text-[13px] text-muted">
          Choose how you'd like to create your Alodra
          account.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        {googleEnabled && (
          <>
            <GoogleSignInButton
              onCredential={handleGoogleCredential}
            />

            {googleSubmitting && (
              <p className="text-[13px] text-muted text-center">
                Creating your account...
              </p>
            )}
          </>
        )}

        {googleEnabled && emailEnabled && (
          <div className="flex items-center gap-3 my-1">
            <div className="h-px bg-line flex-1" />

            <span className="text-[11px] uppercase tracking-[0.2em] text-muted">
              or
            </span>

            <div className="h-px bg-line flex-1" />
          </div>
        )}

        {emailEnabled && (
          <button
            type="button"
            onClick={() => {
              setError(null);
              setMode("email");
            }}
            className="border border-line px-4 py-3.5 text-[13px] uppercase tracking-wide hover:border-ink transition-colors"
          >
            Create account with Email
          </button>
        )}

        {error && (
          <p className="text-[13px] text-red-700 text-center">
            {error}
          </p>
        )}
      </div>

      <p className="text-[13px] text-muted text-center mt-8">
        Already have an account?{" "}
        <Link
          to="/login"
          className="text-moss underline"
        >
          Log in
        </Link>
      </p>
    </section>
  );
}