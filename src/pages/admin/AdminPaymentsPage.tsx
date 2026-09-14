import { useState } from "react";
import { Link } from "react-router-dom";
import { useAdminPayments } from "../../hooks/useAdmin";
import type { OrderStatus } from "../../types";
import type { RefundStatus } from "../../hooks/useAdmin";

const ORDER_STATUSES: OrderStatus[] = ["PENDING_PAYMENT", "PAID", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];
const REFUND_STATUSES: RefundStatus[] = ["REQUESTED", "PROCESSING", "SUCCEEDED", "FAILED"];

const ORDER_STATUS_COLOR: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "text-muted",
  PAID: "text-moss",
  PROCESSING: "text-moss",
  SHIPPED: "text-moss",
  DELIVERED: "text-moss",
  CANCELLED: "text-clay",
  REFUNDED: "text-clay",
};

const REFUND_STATUS_COLOR: Record<RefundStatus, string> = {
  REQUESTED: "text-muted",
  PROCESSING: "text-muted",
  SUCCEEDED: "text-moss",
  FAILED: "text-clay",
};

export function AdminPaymentsPage() {
  const [q, setQ] = useState("");
  const [orderStatus, setOrderStatus] = useState<OrderStatus | "">("");
  const [refundStatus, setRefundStatus] = useState<RefundStatus | "">("");
  const [page, setPage] = useState(0);

  const { data, isLoading, isError } = useAdminPayments(
    {
      q: q.trim() || undefined,
      orderStatus: orderStatus || undefined,
      refundStatus: refundStatus || undefined,
    },
    page
  );

  return (
    <div>
      <h1 className="font-display text-3xl mb-6">Payments</h1>

      <div className="flex flex-wrap gap-3 mb-4">
        <input
          type="text"
          placeholder="Order ID, Razorpay ID, or customer"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(0);
          }}
          className="border border-line px-3 py-2 text-[13px] bg-surface min-w-[260px]"
        />
        <select
          value={orderStatus}
          onChange={(e) => {
            setOrderStatus(e.target.value as OrderStatus | "");
            setPage(0);
          }}
          className="border border-line px-3 py-2 text-[13px] bg-surface"
        >
          <option value="">Any order status</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace("_", " ")}
            </option>
          ))}
        </select>
        <select
          value={refundStatus}
          onChange={(e) => {
            setRefundStatus(e.target.value as RefundStatus | "");
            setPage(0);
          }}
          className="border border-line px-3 py-2 text-[13px] bg-surface"
        >
          <option value="">Any refund status</option>
          {REFUND_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {isLoading && <p className="text-muted">Loading...</p>}
      {isError && <p className="text-[13px] text-red-700">Couldn't load payments. Try again shortly.</p>}
      {!isLoading && !isError && data?.content.length === 0 && (
        <p className="text-muted text-[13px]">No payments match these filters.</p>
      )}

      {!isLoading && data && data.content.length > 0 && (
        <>
          <div className="border border-line bg-surface overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-line text-left text-muted uppercase text-[11px] tracking-wide">
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Order status</th>
                  <th className="px-4 py-3">Refund</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {data.content.map((p) => (
                  <tr key={p.orderId} className="border-b border-line last:border-0">
                    <td className="px-4 py-3 font-mono">{p.orderId.slice(0, 8)}</td>
                    <td className="px-4 py-3">{p.customerEmail ?? p.customerPhone ?? <span className="text-muted">—</span>}</td>
                    <td className="px-4 py-3 font-mono">₹{p.amount}</td>
                    <td className={`px-4 py-3 ${ORDER_STATUS_COLOR[p.orderStatus]}`}>{p.orderStatus.replace("_", " ")}</td>
                    <td className={`px-4 py-3 ${p.refundStatus ? REFUND_STATUS_COLOR[p.refundStatus] : "text-muted"}`}>
                      {p.refundStatus ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-muted">{new Date(p.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/admin/payments/${p.orderId}`}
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
