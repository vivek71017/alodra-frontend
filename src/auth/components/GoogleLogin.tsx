import { useState } from "react";

import { useAuth } from "../../hooks/useAuth";
import { GoogleSignInButton } from "../../components/GoogleSignInButton";
import { useLoginRedirect } from "../useLoginRedirect";

interface GoogleLoginProps {
  onBack?: () => void;
}

export function GoogleLogin({
  onBack,
}: GoogleLoginProps) {
  const { googleLogin } = useAuth();
  const redirect = useLoginRedirect();

  const clientId =
    import.meta.env.VITE_GOOGLE_CLIENT_ID;

  const [error, setError] =
    useState<string | null>(null);

  const [submitting, setSubmitting] =
    useState(false);

  const handleCredential = async (
    idToken: string
  ) => {
    setError(null);
    setSubmitting(true);

    try {
      const data = await googleLogin(idToken);

      redirect(data.role);
    } catch (err: any) {
      setError(
        err?.response?.data?.error ??
          "Could not sign in with Google"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="text-[13px] text-muted underline self-start"
        >
          ← Choose a different way to sign in
        </button>
      )}

      <div>
        <h1 className="font-display text-3xl mb-2">
          Sign in
        </h1>

        <p className="text-[13px] text-muted">
          Sign in to your Alodra account with Google.
        </p>
      </div>

      {!clientId && (
        <p className="text-[13px] text-red-700">
          Google Sign-In isn't configured yet. Please
          contact support.
        </p>
      )}

      {clientId && (
        <>
          {submitting && (
            <p className="text-[13px] text-muted">
              Signing in...
            </p>
          )}

          {error && (
            <p className="text-[13px] text-red-700">
              {error}
            </p>
          )}

          <GoogleSignInButton
            onCredential={handleCredential}
          />
        </>
      )}
    </div>
  );
}