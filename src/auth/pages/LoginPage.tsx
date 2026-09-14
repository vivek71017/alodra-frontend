import { useMemo, useState } from "react";

import { useAuthMethods } from "../../hooks/useAuth";

import { LoginMethodSelector } from "../components/LoginMethodSelector";
import { GoogleLogin } from "../components/GoogleLogin";
import { EmailPasswordLogin } from "../components/EmailPasswordLogin";
import { PhoneOtpLogin } from "../components/PhoneOtpLogin";

import type { AuthMethod } from "../types";

export function LoginPage() {
  const {
    data: methods,
    isLoading,
    isError,
  } = useAuthMethods();

  const [selected, setSelected] =
    useState<AuthMethod | null>(null);

  const enabledMethods = useMemo<AuthMethod[]>(() => {
    if (!methods) {
      return [];
    }

    const list: AuthMethod[] = [];

    if (methods.google) {
      list.push("google");
    }

    if (methods.emailPassword) {
      list.push("email");
    }

    if (methods.phoneOtp) {
      list.push("phone");
    }

    return list;
  }, [methods]);

  if (isLoading) {
    return (
      <section className="max-w-sm mx-auto px-5 py-16">
        <p className="text-[13px] text-muted">
          Loading...
        </p>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="max-w-sm mx-auto px-5 py-16">
        <h1 className="font-display text-3xl mb-3">
          Sign in
        </h1>

        <p className="text-[13px] text-red-700">
          We couldn't load the available login methods.
          Please try again.
        </p>
      </section>
    );
  }

  if (enabledMethods.length === 0) {
    return (
      <section className="max-w-sm mx-auto px-5 py-16">
        <h1 className="font-display text-3xl mb-3">
          Sign in
        </h1>

        <p className="text-[13px] text-red-700">
          No login methods are currently available.
          Please contact support.
        </p>
      </section>
    );
  }

  /*
   * If only one login method is enabled, skip the
   * method selector.
   */
  const activeMethod: AuthMethod | null =
    enabledMethods.length === 1
      ? enabledMethods[0]
      : selected;

  return (
    <section className="max-w-sm mx-auto px-5 py-16">
      {activeMethod === null && (
        <LoginMethodSelector
          enabledMethods={enabledMethods}
          onSelect={setSelected}
        />
      )}

      {activeMethod === "google" && (
        <GoogleLogin
          onBack={
            enabledMethods.length > 1
              ? () => setSelected(null)
              : undefined
          }
        />
      )}

      {activeMethod === "email" && (
        <EmailPasswordLogin
          onBack={
            enabledMethods.length > 1
              ? () => setSelected(null)
              : undefined
          }
        />
      )}

      {activeMethod === "phone" && (
        <PhoneOtpLogin
          onBack={
            enabledMethods.length > 1
              ? () => setSelected(null)
              : undefined
          }
        />
      )}
    </section>
  );
}