import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useAdminBanners, useDeleteBanner, type Banner } from "../../hooks/useAdmin";
import { AdminBannerForm } from "./AdminBannerForm";
import { AdminPager } from "../../components/admin/AdminPager";
import { ConfirmDialog } from "../../components/admin/ConfirmDialog";
import { ErrorState } from "../../components/ErrorState";
import { useToast } from "../../store/ToastContext";

const PAGE_SIZE = 20;

export function AdminBannersPage() {
  const [page, setPage] = useState(0);
  const { data, isLoading, isError, refetch } = useAdminBanners(page);
  const deleteBanner = useDeleteBanner();
  const { showToast } = useToast();
  const [editing, setEditing] = useState<Banner | null | "new">(null);
  const [confirmTarget, setConfirmTarget] = useState<Banner | null>(null);

  const confirmDelete = () => {
    if (!confirmTarget) return;
    deleteBanner.mutate(confirmTarget.id, {
      onSuccess: () => {
        showToast("Banner deleted");
        setConfirmTarget(null);
      },
      onError: (err: any) => showToast(err?.response?.data?.error ?? "Could not delete banner", "error"),
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl">Banners</h1>
        <button onClick={() => setEditing("new")} className="flex items-center gap-1.5 bg-ink text-surface px-4 py-2 text-[13px] uppercase tracking-wide hover:bg-moss transition-colors">
          <Plus size={14} /> New banner
        </button>
      </div>

      {isLoading && <p className="text-muted">Loading...</p>}
      {isError && <ErrorState message="We couldn't load banners." onRetry={() => refetch()} />}

      {!isLoading && !isError && data && data.content.length === 0 && (
        <p className="text-muted py-10 text-center">No banners yet — create your first one.</p>
      )}

      {!isLoading && !isError && data && data.content.length > 0 && (
        <>
          <div className="flex flex-col gap-3">
            {data.content.map((b) => (
              <div key={b.id} className="border border-line bg-surface p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="h-14 w-24 shrink-0 border border-line bg-bg overflow-hidden flex items-center justify-center">
                    {b.imageUrl ? (
                      <img src={b.imageUrl} alt={b.title} className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-[10px] text-muted uppercase">No image</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium truncate">{b.title}</p>
                    <p className="text-[12px] text-muted truncate">{b.subtitle}</p>
                    <p className="text-[11px] text-muted mt-1">
                      order: {b.displayOrder} ·{" "}
                      <span className={b.active ? "text-moss" : "text-clay"}>
                        {b.active ? "active" : "inactive"}
                        {b.active && !b.imageUrl && " (won't show — no image yet)"}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button onClick={() => setEditing(b)} className="text-muted hover:text-ink" aria-label="Edit">
                    <Pencil size={14} />
                  </button>
                  <button onClick={() => setConfirmTarget(b)} className="text-muted hover:text-red-700" aria-label="Delete">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <AdminPager page={data.number} totalPages={data.totalPages} totalElements={data.totalElements} pageSize={PAGE_SIZE} onChange={setPage} />
        </>
      )}

      {editing !== null && <AdminBannerForm existing={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}

      {confirmTarget && (
        <ConfirmDialog
          title="Delete banner?"
          message={`"${confirmTarget.title}" will be permanently removed from the homepage. This cannot be undone.`}
          confirmLabel="Delete"
          pending={deleteBanner.isPending}
          onConfirm={confirmDelete}
          onCancel={() => setConfirmTarget(null)}
        />
      )}
    </div>
  );
}
