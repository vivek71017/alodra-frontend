import { useRef, useState } from "react";
import { ImageIcon, Upload } from "lucide-react";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

interface ImageUploadFieldProps {
  label: string;
  /** Current image URL, if any (existing image while editing). */
  currentUrl?: string | null;
  /** Called with the picked File once it passes client-side validation — the caller
   *  owns the actual upload request (each entity type hits a different endpoint) and
   *  should pass back isUploading/uploadError. */
  onFileSelected: (file: File) => void;
  isUploading?: boolean;
  uploadError?: string | null;
  /** Shown instead of the upload control when the entity doesn't exist yet (a new
   *  category/banner/product needs to be saved once before it has an id to upload
   *  against) — see each form's usage. */
  disabledReason?: string;
}

/**
 * One shared browse → validate → preview → upload control, used by
 * AdminProductForm/AdminCategoryForm/AdminBannerForm instead of a plain "Image URL"
 * text field. Client-side validation here (type/size) is a UX convenience only — the
 * backend's ImageUploadService re-validates independently and is what's authoritative.
 */
export function ImageUploadField({
  label,
  currentUrl,
  onFileSelected,
  isUploading,
  uploadError,
  disabledReason,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleFile = (file: File | undefined) => {
    setLocalError(null);
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      setLocalError("Please choose a JPEG, PNG, or WEBP image.");
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setLocalError("Image must be under 5MB.");
      return;
    }
    setPreview(URL.createObjectURL(file));
    onFileSelected(file);
  };

  const displayUrl = preview ?? currentUrl ?? null;

  return (
    <div className="flex flex-col gap-2">
      <label className="text-[12px] uppercase tracking-wide text-muted">{label}</label>

      <div className="flex items-center gap-4">
        <div className="h-20 w-20 shrink-0 border border-line bg-bg flex items-center justify-center overflow-hidden">
          {displayUrl ? (
            <img src={displayUrl} alt="Preview" className="h-full w-full object-cover" />
          ) : (
            <ImageIcon size={22} className="text-muted" />
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          {disabledReason ? (
            <p className="text-[12px] text-muted">{disabledReason}</p>
          ) : (
            <>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={isUploading}
                className="flex items-center gap-1.5 border border-line px-3 py-1.5 text-[12px] uppercase tracking-wide hover:border-ink transition-colors disabled:opacity-40 w-fit"
              >
                <Upload size={12} />
                {isUploading ? "Uploading..." : currentUrl ? "Replace image" : "Browse..."}
              </button>
              <input
                ref={inputRef}
                type="file"
                accept={ALLOWED_TYPES.join(",")}
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
              <p className="text-[11px] text-muted">JPEG, PNG, or WEBP · up to 5MB</p>
            </>
          )}
          {(localError || uploadError) && <p className="text-[12px] text-red-700">{localError ?? uploadError}</p>}
        </div>
      </div>
    </div>
  );
}
