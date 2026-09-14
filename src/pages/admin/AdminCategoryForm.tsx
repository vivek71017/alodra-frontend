import { useState } from "react";
import type { AdminCategory, Category } from "../../types";
import { useCreateCategory, useUpdateCategory, useUploadCategoryImage, type CategoryInput } from "../../hooks/useAdminCategories";
import { useToast } from "../../store/ToastContext";
import { AdminModal } from "../../components/admin/AdminModal";
import { ImageUploadField } from "../../components/admin/ImageUploadField";
import { ConfirmDialog } from "../../components/admin/ConfirmDialog";

export function AdminCategoryForm({ existing, onClose }: { existing: (Category | AdminCategory) | null; onClose: () => void }) {
  const [form, setForm] = useState<CategoryInput>({
    name: existing?.name ?? "",
    description: existing?.description ?? "",
    imageUrl: existing?.imageUrl ?? "",
    displayOrder: existing?.displayOrder ?? 0,
  });
  const [active, setActive] = useState(existing?.active ?? true);
  const [dirty, setDirty] = useState(false);
  const [confirmDeactivate, setConfirmDeactivate] = useState(false);
  // Once a category is created, we track its id locally so the image field can start
  // uploading against it immediately without closing/reopening the form.
  const [createdId, setCreatedId] = useState<string | null>(existing?.id ?? null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);

  const create = useCreateCategory();
  const update = useUpdateCategory();
  const uploadImage = useUploadCategoryImage();
  const { showToast } = useToast();

  const activeProductCount = existing && "activeProductCount" in existing ? existing.activeProductCount : 0;

  const set = <K extends keyof CategoryInput>(key: K, value: CategoryInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setDirty(true);
  };

  const doSave = async () => {
    try {
      if (createdId) {
        await update.mutateAsync({ id: createdId, input: { ...form, active } });
        showToast("Category saved", "success");
        onClose();
      } else {
        const created = await create.mutateAsync(form);
        // Category now exists — switch the form into "editing" mode so the image field
        // becomes usable, instead of closing (the admin still needs to upload an image).
        setCreatedId(created.id);
        setDirty(false);
        showToast("Category created — you can now add an image below.", "success");
      }
    } catch (err: any) {
      showToast(err?.response?.data?.error ?? "Could not save category", "error");
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Deactivating a category with active products still under it is allowed (products
    // keep working — see CategoryDto.AdminResponse's javadoc — but is worth a confirm,
    // since it's easy to do by accident and less discoverable than deactivating a
    // product directly).
    if (createdId && existing?.active && !active && activeProductCount > 0) {
      setConfirmDeactivate(true);
      return;
    }
    await doSave();
  };

  const handleImageSelected = (file: File) => {
    if (!createdId) return;
    uploadImage.mutate(
      { id: createdId, file },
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

  return (
    <>
      <AdminModal title={createdId ? "Edit category" : "New category"} onClose={onClose} isDirty={dirty}>
        <form onSubmit={submit} className="p-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] uppercase tracking-wide text-muted" htmlFor="cat-name">
              Category name
            </label>
            <input
              id="cat-name"
              required
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              className="border border-line px-3 py-2.5 bg-bg"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] uppercase tracking-wide text-muted" htmlFor="cat-desc">
              Description
            </label>
            <textarea
              id="cat-desc"
              value={form.description ?? ""}
              onChange={(e) => set("description", e.target.value)}
              rows={2}
              className="border border-line px-3 py-2.5 bg-bg resize-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] uppercase tracking-wide text-muted" htmlFor="cat-order">
              Display order
            </label>
            <input
              id="cat-order"
              type="number"
              value={form.displayOrder}
              onChange={(e) => set("displayOrder", Number(e.target.value))}
              className="border border-line px-3 py-2.5 bg-bg"
            />
            <p className="text-[11px] text-muted">Lower numbers appear first in the navbar and shop filters.</p>
          </div>

          <ImageUploadField
            label="Category image"
            currentUrl={uploadedUrl ?? form.imageUrl}
            onFileSelected={handleImageSelected}
            isUploading={uploadImage.isPending}
            uploadError={uploadImage.isError ? "Could not upload image" : null}
            disabledReason={createdId ? undefined : "Save the category first, then you can add an image."}
          />

          {existing && (
            <label className="flex items-center gap-2 text-[13px]">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => {
                  setActive(e.target.checked);
                  setDirty(true);
                }}
              />
              Active (visible in navigation and shop filters)
            </label>
          )}
          {existing && activeProductCount > 0 && (
            <p className="text-[11px] text-muted -mt-2">
              {activeProductCount} active product{activeProductCount === 1 ? "" : "s"} currently in this category.
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="bg-ink text-surface py-3 text-[13px] uppercase tracking-wide hover:bg-moss transition-colors disabled:opacity-40"
          >
            {pending ? "Saving..." : createdId ? "Save changes" : "Create category"}
          </button>
        </form>
      </AdminModal>

      {confirmDeactivate && (
        <ConfirmDialog
          title="Deactivate category?"
          message={`This category still has ${activeProductCount} active product${activeProductCount === 1 ? "" : "s"}. They will stay active and orderable, but this category will no longer appear in navigation or shop filters.`}
          confirmLabel="Deactivate anyway"
          pending={pending}
          onConfirm={async () => {
            setConfirmDeactivate(false);
            await doSave();
          }}
          onCancel={() => setConfirmDeactivate(false)}
        />
      )}
    </>
  );
}
