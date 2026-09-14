interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  pending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * One shared confirmation dialog for every destructive/consequential admin action
 * (product deactivation, category deactivation, banner deletion) — so a single
 * accidental click never fires the action itself; the click only opens this, and the
 * action happens on explicit confirmation here.
 */
export function ConfirmDialog({
  title,
  message,
  confirmLabel = "Confirm",
  danger = true,
  pending = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-surface border border-line max-w-sm w-full p-6 flex flex-col gap-4">
        <h2 className="font-display text-xl">{title}</h2>
        <p className="text-[13px] text-muted leading-relaxed">{message}</p>
        <div className="flex justify-end gap-3 mt-2">
          <button
            onClick={onCancel}
            disabled={pending}
            className="px-4 py-2 text-[13px] uppercase tracking-wide text-muted hover:text-ink transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={pending}
            className={`px-4 py-2 text-[13px] uppercase tracking-wide text-surface transition-colors disabled:opacity-50 ${
              danger ? "bg-red-700 hover:bg-red-800" : "bg-ink hover:bg-moss"
            }`}
          >
            {pending ? "Working..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
