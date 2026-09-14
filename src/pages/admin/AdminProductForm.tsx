import { useState } from "react";
import type { Product } from "../../types";
import { useCreateProduct, useUpdateProduct, useUploadProductImage, type ProductWriteInput } from "../../hooks/useAdmin";
import { useCategories } from "../../hooks/useCategories";
import { useToast } from "../../store/ToastContext";
import { AdminModal } from "../../components/admin/AdminModal";
import { ImageUploadField } from "../../components/admin/ImageUploadField";

export function AdminProductForm({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const isEdit = !!product;
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const uploadImage = useUploadProductImage();
  const { data: categories } = useCategories();

  const [form, setForm] = useState<ProductWriteInput>({
    name: product?.name ?? "",
    categorySlug: product?.category.slug ?? "",
    activeIngredient: product?.activeIngredient ?? "",
    activePercentage: product?.activePercentage ?? "",
    description: product?.description ?? "",
    price: product?.price ?? 0,
    stockQuantity: product?.stockQuantity ?? 0,
    imageUrl: product?.imageUrl ?? "",
  });
  const [active, setActive] = useState(product?.active ?? true);
  const [error, setError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [createdProduct, setCreatedProduct] = useState<Product | null>(product);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const { showToast } = useToast();

  const set = <K extends keyof ProductWriteInput>(key: K, value: ProductWriteInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setDirty(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      if (createdProduct) {
        await updateProduct.mutateAsync({ id: createdProduct.id, input: form, active });
        showToast("Product updated", "success");
        onClose();
      } else {
        const created = await createProduct.mutateAsync(form);
        // Stay open so the image can be uploaded against the now-known product id,
        // instead of forcing a second "edit" pass just to add a photo.
        setCreatedProduct(created);
        setDirty(false);
        showToast("Product created — you can now add an image below.", "success");
      }
    } catch (err: any) {
      const message = err?.response?.data?.error ?? "Could not save this product";
      setError(message);
      showToast(message, "error");
    }
  };

  const handleImageSelected = (file: File) => {
    if (!createdProduct) return;
    uploadImage.mutate(
      { id: createdProduct.id, file },
      {
        onSuccess: (data) => {
          setUploadedUrl(data.imageUrl ?? null);
          showToast("Image uploaded", "success");
        },
        onError: (err: any) => showToast(err?.response?.data?.error ?? "Could not upload image", "error"),
      }
    );
  };

  const pending = createProduct.isPending || updateProduct.isPending;

  return (
    <AdminModal title={createdProduct ? "Edit product" : "New product"} onClose={onClose} isDirty={dirty}>
      <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] uppercase tracking-wide text-muted" htmlFor="prod-name">
            Product name
          </label>
          <input
            id="prod-name"
            required
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            className="border border-line px-3 py-2.5 bg-bg"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] uppercase tracking-wide text-muted" htmlFor="prod-category">
            Category
          </label>
          <select
            id="prod-category"
            required
            value={form.categorySlug}
            onChange={(e) => set("categorySlug", e.target.value)}
            className="border border-line px-3 py-2.5 bg-bg"
          >
            <option value="" disabled>
              Select a category
            </option>
            {categories?.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] uppercase tracking-wide text-muted" htmlFor="prod-ingredient">
              Active ingredient
            </label>
            <input
              id="prod-ingredient"
              value={form.activeIngredient}
              onChange={(e) => set("activeIngredient", e.target.value)}
              className="border border-line px-3 py-2.5 bg-bg"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] uppercase tracking-wide text-muted" htmlFor="prod-percentage">
              Active percentage
            </label>
            <input
              id="prod-percentage"
              placeholder="e.g. 10%"
              value={form.activePercentage}
              onChange={(e) => set("activePercentage", e.target.value)}
              className="border border-line px-3 py-2.5 bg-bg"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[12px] uppercase tracking-wide text-muted" htmlFor="prod-description">
            Description
          </label>
          <textarea
            id="prod-description"
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            rows={3}
            className="border border-line px-3 py-2.5 bg-bg resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] uppercase tracking-wide text-muted" htmlFor="prod-price">
              Price (₹)
            </label>
            <input
              id="prod-price"
              required
              type="number"
              min={0}
              step="0.01"
              value={form.price}
              onChange={(e) => set("price", Number(e.target.value))}
              className="border border-line px-3 py-2.5 bg-bg"
            />
            <p className="text-[11px] text-muted">Enter the selling price.</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[12px] uppercase tracking-wide text-muted" htmlFor="prod-stock">
              Stock quantity
            </label>
            <input
              id="prod-stock"
              required
              type="number"
              min={0}
              value={form.stockQuantity}
              onChange={(e) => set("stockQuantity", Number(e.target.value))}
              className="border border-line px-3 py-2.5 bg-bg"
            />
            <p className="text-[11px] text-muted">Number of units currently available.</p>
          </div>
        </div>

        <ImageUploadField
          label="Product image"
          currentUrl={uploadedUrl ?? form.imageUrl}
          onFileSelected={handleImageSelected}
          isUploading={uploadImage.isPending}
          uploadError={uploadImage.isError ? "Could not upload image" : null}
          disabledReason={createdProduct ? undefined : "Save the product first, then you can add an image."}
        />

        {isEdit && (
          <label className="flex items-center gap-2 text-[13px]">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => {
                setActive(e.target.checked);
                setDirty(true);
              }}
            />
            Active (visible in the storefront)
          </label>
        )}

        {error && <p className="text-[13px] text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={pending}
          className="bg-ink text-surface py-3 text-[13px] uppercase tracking-wide hover:bg-moss transition-colors disabled:opacity-40"
        >
          {pending ? "Saving..." : createdProduct ? "Save changes" : "Create product"}
        </button>
      </form>
    </AdminModal>
  );
}
