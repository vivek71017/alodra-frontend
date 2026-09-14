import { useState } from "react";
import { X } from "lucide-react";
import { ConfirmDialog } from "./ConfirmDialog";

interface AdminModalProps {
  title: string;
  onClose: () => void;
  /** True once the form has any unsaved edits — while true, clicking the backdrop or
   *  the X asks for confirmation instead of discarding silently. Forms that don't track
   *  dirty state can omit this (defaults to false = close instantly, previous behavior). */
  isDirty?: boolean;
  children: React.ReactNode;
  maxWidthClassName?: string;
}

/**
 * Every admin create/edit form (Product/Category/Banner) renders inside this instead
 * of its own bare `<div onClick={onClose}>` backdrop — a single accidental click
 * outside the form can no longer discard entered data unnoticed.
 */
export function AdminModal({ title, onClose, isDirty = false, children, maxWidthClassName = "max-w-lg" }: AdminModalProps) {
  const [confirmingClose, setConfirmingClose] = useState(false);

  const requestClose = () => {
    if (isDirty) setConfirmingClose(true);
    else onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-5" onClick={requestClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className={`bg-surface border border-line w-full max-h-[90vh] overflow-y-auto ${maxWidthClassName}`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-line">
          <h2 className="font-display text-xl">{title}</h2>
          <button onClick={requestClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>

      {confirmingClose && (
        <ConfirmDialog
          title="Discard unsaved changes?"
          message="You have unsaved changes. Closing now will discard them."
          confirmLabel="Discard"
          onConfirm={onClose}
          onCancel={() => setConfirmingClose(false)}
        />
      )}
    </div>
  );
}
