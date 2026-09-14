import type { AuthMethod } from "../types";

interface LoginMethodSelectorProps {
  enabledMethods: AuthMethod[];
  onSelect: (method: AuthMethod) => void;
}

const LABELS: Record<AuthMethod, string> = {
  google: "Continue with Google",
  email: "Continue with Email",
  phone: "Continue with Phone",
};

const DESCRIPTIONS: Record<AuthMethod, string> = {
  google: "Use your Google account",
  email: "Use your email and password",
  phone: "Use a one-time verification code",
};

export function LoginMethodSelector({
  enabledMethods,
  onSelect,
}: LoginMethodSelectorProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="mb-2">
        <h1 className="font-display text-3xl mb-2">
          Sign in
        </h1>

        <p className="text-[13px] text-muted">
          Choose how you'd like to sign in.
        </p>
      </div>

      {enabledMethods.map((method) => (
        <button
          key={method}
          type="button"
          onClick={() => onSelect(method)}
          className="w-full border border-line px-4 py-4 text-left hover:border-ink transition-colors group"
        >
          <span className="block text-[13px] uppercase tracking-wide group-hover:text-moss transition-colors">
            {LABELS[method]}
          </span>

          <span className="block text-[12px] text-muted mt-1">
            {DESCRIPTIONS[method]}
          </span>
        </button>
      ))}
    </div>
  );
}