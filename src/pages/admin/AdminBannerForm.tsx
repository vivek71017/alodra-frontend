import { useState } from "react";
import { useCreateBanner, useUpdateBanner, useUploadBannerImage, type Banner, type BannerInput } from "../../hooks/useAdmin";
import { useToast } from "../../store/ToastContext";
import { AdminModal } from "../../components/admin/AdminModal";
import { ImageUploadField } from "../../components/admin/ImageUploadField";

const EMPTY: BannerInput = { title: "", subtitle: "", imageUrl: null, linkUrl: "", displayOrder: 0, active: true };

export function AdminBannerForm({ existing, onClose }: { existing: Banner | null; onClose: () => void }) {
  const [form, setForm] = useState<BannerInput>(existing ?? EMPTY);
  const [dirty, setDirty] = useState(false);
  const [createdBanner, setCreatedBanner] = useState<Banner | null>(existing);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const create = useCreateBanner();
  const update = useUpdateBanner();
  const uploadImage = useUploadBannerImage();
  const { showToast } = useToast();

  const set = <K extends keyof BannerInput>(key: K, value: BannerInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setDirty(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (createdBanner) {
        await update.mutateAsync({ id: createdBanner.id, input: form });
        showToast("Banner saved", "success");
        onClose();
      } else {
        const created = await create.mutateAsync(form);
        setCreatedBanner(created);
        setDirty(false);
        showToast("Banner created — add an image below so it shows on the homepage.", "success");
      }
    } catch (err: any) {
      showToast(err?.response?.data?.error ?? "Could not save banner", "error");
    }
  };

  const handleImageSelected = (file: File) => {
    if (!createdBanner) return;
    uploadImage.mutate(
      { id: createdBanner.id, file },
      {
        onSuccess: (data) => {
          setUploadedUrl(data.imageUrl);
          showToast("Image uploaded", "success");
        },
        onError: (err: any) => showToast(err?.response?.data?.error ?? "Could not upload image", "error"),
      }
    );
  };

  const pending = create.isPending || update.isPending;
  const currentImageUrl = uploadedUrl ?? form.imageUrl;

  return (
    <AdminModal title={createdBanner ? "Edit banner" : "New banner"} onClose={onClose} isDirty={dirty}>
      <form onSubmit={submit} className="p-6 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] uppercase tracking-wide text-muted" htmlFor="banner-title">
            Title
          </label>
          <input
            id="banner-title"
            required
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            className="border border-line px-3 py-2.5 bg-bg"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] uppercase tracking-wide text-muted" htmlFor="banner-subtitle">
            Subtitle
          </label>
          <input
            id="banner-subtitle"
            value={form.subtitle ?? ""}
            onChange={(e) => set("subtitle", e.target.value)}
            className="border border-line px-3 py-2.5 bg-bg"
          />
        </div>

        <ImageUploadField
          label="Banner image"
          currentUrl={currentImageUrl}
          onFileSelected={handleImageSelected}
          isUploading={uploadImage.isPending}
          uploadError={uploadImage.isError ? "Could not upload image" : null}
          disabledReason={createdBanner ? undefined : "Save the banner first, then you can add an image."}
        />
        {!currentImageUrl && (
          <p className="text-[11px] text-clay -mt-2">
            A banner without an image never appears on the homepage, even if marked active.
          </p>
        )}

        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] uppercase tracking-wide text-muted" htmlFor="banner-link">
            Link URL
          </label>
          <input
            id="banner-link"
            placeholder="e.g. /shop?category=sunscreen"
            value={form.linkUrl ?? ""}
            onChange={(e) => set("linkUrl", e.target.value)}
            className="border border-line px-3 py-2.5 bg-bg"
          />
          <p className="text-[11px] text-muted">Optional — where clicking the banner takes shoppers.</p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] uppercase tracking-wide text-muted" htmlFor="banner-order">
            Display order
          </label>
          <input
            id="banner-order"
            type="number"
            value={form.displayOrder}
            onChange={(e) => set("displayOrder", Number(e.target.value))}
            className="border border-line px-3 py-2.5 bg-bg"
          />
          <p className="text-[11px] text-muted">Lower numbers appear first on the homepage.</p>
        </div>

        <label className="flex items-center gap-2 text-[13px]">
          <input type="checkbox" checked={form.active} onChange={(e) => set("active", e.target.checked)} />
          Active (shown on the homepage)
        </label>

        <button
          type="submit"
          disabled={pending}
          className="bg-ink text-surface py-3 text-[13px] uppercase tracking-wide hover:bg-moss transition-colors disabled:opacity-40"
        >
          {pending ? "Saving..." : createdBanner ? "Save changes" : "Create banner"}
        </button>
      </form>
    </AdminModal>
  );
}
