import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { useAdminCategories, useUpdateCategory, type CategoryInput } from "../../hooks/useAdminCategories";
import { AdminCategoryForm } from "./AdminCategoryForm";
import { AdminPager } from "../../components/admin/AdminPager";
import { ConfirmDialog } from "../../components/admin/ConfirmDialog";
import { ErrorState } from "../../components/ErrorState";
import { useToast } from "../../store/ToastContext";
import type { AdminCategory } from "../../types";

const PAGE_SIZE = 50;

export function AdminCategoriesPage() {
  const [page, setPage] = useState(0);
  const { data, isLoading, isError, refetch } = useAdminCategories(page);
  const [editing, setEditing] = useState<AdminCategory | null | "new">(null);
  const [confirmTarget, setConfirmTarget] = useState<AdminCategory | null>(null);
  const update = useUpdateCategory();
  const { showToast } = useToast();

  const confirmDeactivate = async () => {
    if (!confirmTarget) return;
    const input: CategoryInput & { active: boolean } = {
      name: confirmTarget.name,
      description: confirmTarget.description ?? undefined,
      imageUrl: confirmTarget.imageUrl ?? undefined,
      displayOrder: confirmTarget.displayOrder,
      active: false,
    };
    try {
      await update.mutateAsync({ id: confirmTarget.id, input });
      showToast("Category deactivated", "success");
      setConfirmTarget(null);
    } catch (err: any) {
      showToast(err?.response?.data?.error ?? "Could not deactivate category", "error");
    }
  };

  const reactivate = async (c: AdminCategory) => {
    try {
      await update.mutateAsync({
        id: c.id,
        input: { name: c.name, description: c.description ?? undefined, imageUrl: c.imageUrl ?? undefined, displayOrder: c.displayOrder, active: true },
      });
      showToast("Category reactivated", "success");
    } catch (err: any) {
      showToast(err?.response?.data?.error ?? "Could not reactivate category", "error");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl">Categories</h1>
        <button onClick={() => setEditing("new")} className="flex items-center gap-1.5 bg-ink text-surface px-4 py-2 text-[13px] uppercase tracking-wide hover:bg-moss transition-colors">
          <Plus size={14} /> New category
        </button>
      </div>

      {isLoading && <p className="text-muted">Loading...</p>}
      {isError && <ErrorState message="We couldn't load categories." onRetry={() => refetch()} />}

      {!isLoading && !isError && data && data.content.length === 0 && (
        <p className="text-muted py-10 text-center">No categories yet — create your first one.</p>
      )}

      {!isLoading && !isError && data && data.content.length > 0 && (
        <>
          <div className="border border-line bg-surface overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-line text-left text-muted uppercase text-[11px] tracking-wide">
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Slug</th>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Active products</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {data.content.map((c) => (
                  <tr key={c.id} className={`border-b border-line last:border-0 ${!c.active ? "opacity-50" : ""}`}>
                    <td className="px-4 py-3">{c.name}</td>
                    <td className="px-4 py-3 font-mono text-muted">{c.slug}</td>
                    <td className="px-4 py-3 font-mono">{c.displayOrder}</td>
                    <td className="px-4 py-3 font-mono text-muted">{c.activeProductCount}</td>
                    <td className="px-4 py-3">
                      <span className={c.active ? "text-moss" : "text-muted"}>{c.active ? "Active" : "Deactivated"}</span>
                    </td>
                    <td className="px-4 py-3 text-right flex items-center justify-end gap-3">
                      {c.active ? (
                        <button
                          onClick={() => setConfirmTarget(c)}
                          className="text-[11px] uppercase tracking-wide text-muted hover:text-red-700 transition-colors"
                        >
                          Deactivate
                        </button>
                      ) : (
                        <button
                          onClick={() => reactivate(c)}
                          disabled={update.isPending}
                          className="text-[11px] uppercase tracking-wide text-muted hover:text-moss transition-colors"
                        >
                          Reactivate
                        </button>
                      )}
                      <button onClick={() => setEditing(c)} className="text-muted hover:text-ink" aria-label={`Edit ${c.name}`}>
                        <Pencil size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <AdminPager page={data.number} totalPages={data.totalPages} totalElements={data.totalElements} pageSize={PAGE_SIZE} onChange={setPage} />
        </>
      )}

      {editing !== null && <AdminCategoryForm existing={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}

      {confirmTarget && (
        <ConfirmDialog
          title="Deactivate category?"
          message={
            confirmTarget.activeProductCount > 0
              ? `"${confirmTarget.name}" has ${confirmTarget.activeProductCount} active product${confirmTarget.activeProductCount === 1 ? "" : "s"}. They'll remain active and orderable, but this category will no longer appear in navigation or shop filters.`
              : `"${confirmTarget.name}" will no longer appear in navigation or shop filters. You can reactivate it any time.`
          }
          confirmLabel="Deactivate"
          pending={update.isPending}
          onConfirm={confirmDeactivate}
          onCancel={() => setConfirmTarget(null)}
        />
      )}
    </div>
  );
}
