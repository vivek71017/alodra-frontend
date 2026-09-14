interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

/**
 * A consistent "something went wrong" block for any page whose primary data request
 * can fail — never leaves a blank/ambiguous screen. onRetry is optional: list pages
 * backed by TanStack Query pass `refetch`; pages that don't need a manual retry action
 * can omit it.
 */
export function ErrorState({ message = "Something went wrong loading this page.", onRetry }: ErrorStateProps) {
  return (
    <div className="py-16 text-center flex flex-col items-center gap-4">
      <p className="text-[13px] text-red-700">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="border border-line px-4 py-2 text-[13px] uppercase tracking-wide hover:border-ink transition-colors"
        >
          Try again
        </button>
      )}
    </div>
  );
}
