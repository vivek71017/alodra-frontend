import { useState } from "react";
import { Link } from "react-router-dom";
import { useInventoryList } from "../../hooks/useAdmin";
import type { InventoryStatus } from "../../hooks/useAdmin";

const STATUS_FILTERS: { value: InventoryStatus | ""; label: string }[] = [
  { value: "", label: "All" },
  { value: "IN_STOCK", label: "In Stock" },
  { value: "LOW_STOCK", label: "Low Stock" },
  { value: "OUT_OF_STOCK", label: "Out of Stock" },
];

const STATUS_LABEL: Record<InventoryStatus, string> = {
  IN_STOCK: "In Stock",
  LOW_STOCK: "Low",
  OUT_OF_STOCK: "Out",
};

const STATUS_COLOR: Record<InventoryStatus, string> = {
  IN_STOCK: "text-moss",
  LOW_STOCK: "text-clay",
  OUT_OF_STOCK: "text-red-700",
};

export function AdminInventoryPage() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<InventoryStatus | "">("");
  const [page, setPage] = useState(0);

  const { data, isLoading, isError } = useInventoryList(
    { q: q.trim() || undefined, status: status || undefined },
    page
  );

  return (
    <div>
      <h1 className="font-display text-3xl mb-6">Inventory</h1>

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <input
          type="text"
          placeholder="Search products..."
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(0);
          }}
          className="border border-line px-3 py-2 text-[13px] bg-surface min-w-[260px]"
        />
        <div className="flex gap-1 border border-line bg-surface p-1">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => {
                setStatus(f.value);
                setPage(0);
              }}
              className={`px-3 py-1.5 text-[12px] transition-colors ${
                status === f.value ? "bg-ink text-surface" : "text-muted hover:text-ink"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading && <p className="text-muted">Loading...</p>}
      {isError && <p className="text-[13px] text-red-700">Couldn't load inventory. Try again shortly.</p>}
      {!isLoading && !isError && data?.content.length === 0 && (
        <p className="text-muted text-[13px]">No products match these filters.</p>
      )}

      {!isLoading && data && data.content.length > 0 && (
        <>
          <div className="border border-line bg-surface overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-line text-left text-muted uppercase text-[11px] tracking-wide">
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Active</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {data.content.map((p) => (
                  <tr key={p.productId} className="border-b border-line last:border-0">
                    <td className="px-4 py-3">{p.name}</td>
                    <td className="px-4 py-3 text-muted">{p.categoryName}</td>
                    <td className="px-4 py-3 font-mono">{p.stockQuantity}</td>
                    <td className={`px-4 py-3 ${STATUS_COLOR[p.status]}`}>{STATUS_LABEL[p.status]}</td>
                    <td className="px-4 py-3 text-muted">{p.active ? "Active" : "Inactive"}</td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/admin/inventory/${p.productId}`}
                        className="text-[11px] uppercase tracking-wide text-muted hover:text-ink border border-line px-3 py-1.5 inline-block"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between mt-4 text-[13px]">
            <span className="text-muted">
              Page {data.number + 1} of {Math.max(data.totalPages, 1)} · {data.totalElements} total
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={data.number === 0}
                className="text-[11px] uppercase tracking-wide text-muted hover:text-ink border border-line px-3 py-1.5 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={data.number + 1 >= data.totalPages}
                className="text-[11px] uppercase tracking-wide text-muted hover:text-ink border border-line px-3 py-1.5 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
