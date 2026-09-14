import { useState } from "react";
import { Link } from "react-router-dom";
import { useAdminOrders } from "../../hooks/useAdmin";
import type { OrderStatus } from "../../types";

const ALL_STATUSES: OrderStatus[] = ["PENDING_PAYMENT", "PAID", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];

const STATUS_COLOR: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "text-muted",
  PAID: "text-moss",
  PROCESSING: "text-moss",
  SHIPPED: "text-moss",
  DELIVERED: "text-moss",
  CANCELLED: "text-clay",
  REFUNDED: "text-clay",
};

export function AdminOrdersPage() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<OrderStatus | "">("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(0);

  const { data, isLoading, isError } = useAdminOrders(
    {
      q: q.trim() || undefined,
      status: status || undefined,
      from: from ? new Date(from).toISOString() : undefined,
      to: to ? new Date(to).toISOString() : undefined,
    },
    page
  );

  return (
    <div>
      <h1 className="font-display text-3xl mb-6">Orders</h1>

      <div className="flex flex-wrap gap-3 mb-4 items-end">
        <input
          type="text"
          placeholder="Order ID, customer email, or phone"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(0);
          }}
          className="border border-line px-3 py-2 text-[13px] bg-surface min-w-[260px]"
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as OrderStatus | "");
            setPage(0);
          }}
          className="border border-line px-3 py-2 text-[13px] bg-surface"
        >
          <option value="">Any status</option>
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace("_", " ")}
            </option>
          ))}
        </select>
        <label className="text-[11px] text-muted flex flex-col gap-1">
          From
          <input
            type="date"
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              setPage(0);
            }}
            className="border border-line px-3 py-2 text-[13px] bg-surface"
          />
        </label>
        <label className="text-[11px] text-muted flex flex-col gap-1">
          To
          <input
            type="date"
            value={to}
            onChange={(e) => {
              setTo(e.target.value);
              setPage(0);
            }}
            className="border border-line px-3 py-2 text-[13px] bg-surface"
          />
        </label>
      </div>

      {isLoading && <p className="text-muted">Loading...</p>}
      {isError && <p className="text-[13px] text-red-700">Couldn't load orders. Try again shortly.</p>}
      {!isLoading && !isError && data?.content.length === 0 && (
        <p className="text-muted text-[13px]">No orders match these filters.</p>
      )}

      {!isLoading && data && data.content.length > 0 && (
        <>
          <div className="border border-line bg-surface overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-line text-left text-muted uppercase text-[11px] tracking-wide">
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {data.content.map((o) => (
                  <tr key={o.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3 font-mono">{o.id.slice(0, 8)}</td>
                    <td className="px-4 py-3">
                      {o.customerEmail ?? o.customerPhone ?? <span className="text-muted">—</span>}
                    </td>
                    <td className="px-4 py-3 text-muted">{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">{o.itemCount}</td>
                    <td className="px-4 py-3 font-mono">₹{o.total}</td>
                    <td className={`px-4 py-3 ${STATUS_COLOR[o.status]}`}>{o.status.replace("_", " ")}</td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/admin/orders/${o.id}`}
                        className="text-[11px] uppercase tracking-wide text-muted hover:text-ink border border-line px-3 py-1.5 inline-block"
                      >
                        View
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
