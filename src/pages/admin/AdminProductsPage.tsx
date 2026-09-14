import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { useAdminProductList, useSetProductActive } from "../../hooks/useAdmin";
import { AdminProductForm } from "./AdminProductForm";
import { AdminPager } from "../../components/admin/AdminPager";
import { ConfirmDialog } from "../../components/admin/ConfirmDialog";
import { ErrorState } from "../../components/ErrorState";
import type { Product } from "../../types";

const PAGE_SIZE = 50;

export function AdminProductsPage() {
  const [page, setPage] = useState(0);
  const { data, isLoading, isError, refetch } = useAdminProductList(page);
  const [editing, setEditing] = useState<Product | null | "new">(null);
  const [confirmTarget, setConfirmTarget] = useState<Product | null>(null);
  const setActive = useSetProductActive();

  const confirmDeactivate = () => {
    if (!confirmTarget) return;
    setActive.mutate(
      { id: confirmTarget.id, active: false, slug: confirmTarget.slug },
      { onSuccess: () => setConfirmTarget(null) }
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl">Products</h1>
        <button
          onClick={() => setEditing("new")}
          className="flex items-center gap-1.5 bg-ink text-surface px-4 py-2 text-[13px] uppercase tracking-wide hover:bg-moss transition-colors"
        >
          <Plus size={14} /> New product
        </button>
      </div>

      {isLoading && <p className="text-muted">Loading...</p>}
      {isError && <ErrorState message="We couldn't load products." onRetry={() => refetch()} />}

      {!isLoading && !isError && data && data.content.length === 0 && (
        <p className="text-muted py-10 text-center">No products yet — create your first one.</p>
      )}

      {!isLoading && !isError && data && data.content.length > 0 && (
        <>
          <div className="border border-line bg-surface overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-line text-left text-muted uppercase text-[11px] tracking-wide">
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {data.content.map((p) => (
                  <tr key={p.id} className={`border-b border-line last:border-0 ${!p.active ? "opacity-50" : ""}`}>
                    <td className="px-4 py-3">{p.name}</td>
                    <td className="px-4 py-3 text-muted">{p.category.name}</td>
                    <td className="px-4 py-3 font-mono">₹{p.price}</td>
                    <td className="px-4 py-3 font-mono">
                      {p.stockQuantity}
                      {p.stockQuantity <= 5 && <span className="text-clay ml-1">low</span>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-[11px] uppercase tracking-wide ${p.active ? "text-moss" : "text-muted"}`}>
                        {p.active ? "Active" : "Deactivated"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right flex items-center justify-end gap-3">
                      {p.active ? (
                        <button
                          onClick={() => setConfirmTarget(p)}
                          className="text-[11px] uppercase tracking-wide text-muted hover:text-red-700 transition-colors"
                        >
                          Deactivate
                        </button>
                      ) : (
                        <button
                          onClick={() => setActive.mutate({ id: p.id, active: true, slug: p.slug })}
                          disabled={setActive.isPending}
                          className="text-[11px] uppercase tracking-wide text-muted hover:text-moss transition-colors"
                        >
                          Reactivate
                        </button>
                      )}
                      <button onClick={() => setEditing(p)} className="text-muted hover:text-ink" aria-label={`Edit ${p.name}`}>
                        <Pencil size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <AdminPager
            page={data.number}
            totalPages={data.totalPages}
            totalElements={data.totalElements}
            pageSize={PAGE_SIZE}
            onChange={setPage}
          />
        </>
      )}

      {editing !== null && (
        <AdminProductForm product={editing === "new" ? null : editing} onClose={() => setEditing(null)} />
      )}

      {confirmTarget && (
        <ConfirmDialog
          title="Deactivate product?"
          message={`"${confirmTarget.name}" will be hidden from the storefront immediately. It is not deleted — you can reactivate it any time, and its order history is preserved.`}
          confirmLabel="Deactivate"
          pending={setActive.isPending}
          onConfirm={confirmDeactivate}
          onCancel={() => setConfirmTarget(null)}
        />
      )}
    </div>
  );
}
