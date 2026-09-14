import type { ReactNode } from "react";
import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAdminPaymentDetail, useAdminSettings, useRefundOrder } from "../../hooks/useAdmin";
import { useToast } from "../../store/ToastContext";
import type { OrderStatus } from "../../types";

const REFUND_ELIGIBLE_STATUSES: OrderStatus[] = ["PAID", "PROCESSING", "SHIPPED", "DELIVERED"];

export function AdminPaymentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: payment, isLoading, isError } = useAdminPaymentDetail(id);
  const { data: paymentSettings } = useAdminSettings("payment");
  const refundOrder = useRefundOrder();
  const { showToast } = useToast();
  const [refundDialogOpen, setRefundDialogOpen] = useState(false);
  const [refundReason, setRefundReason] = useState("");

  if (isLoading) return <p className="text-muted">Loading...</p>;
  if (isError || !payment) return <p className="text-[13px] text-red-700">Couldn't load this payment.</p>;

  const razorpayEnabled = paymentSettings?.["payment.razorpay_enabled"] !== "false";
  const canRefund = REFUND_ELIGIBLE_STATUSES.includes(payment.orderStatus);
  const hasInFlightRefund = payment.refunds.some((r) => r.status === "REQUESTED" || r.status === "PROCESSING");

  const handleRefund = () => {
    if (!refundReason.trim()) {
      showToast("Please enter a reason for this refund", "error");
      return;
    }
    refundOrder.mutate(
      { id: payment.orderId, reason: refundReason.trim() },
      {
        onSuccess: (result) => {
          if (result.status === "SUCCEEDED") {
            showToast(`Refund succeeded. Refund ID: ${result.razorpayRefundId}`, "success");
          } else if (result.status === "PROCESSING") {
            showToast("Refund initiated with Razorpay — it hasn't fully completed yet.", "success");
          } else {
            showToast("Refund failed. No refund was recorded as successful.", "error");
          }
          setRefundDialogOpen(false);
          setRefundReason("");
        },
        onError: (err: any) => showToast(err?.response?.data?.error ?? "Refund failed.", "error"),
      }
    );
  };

  return (
    <div>
      <Link to="/admin/payments" className="text-[13px] text-muted hover:text-ink mb-4 inline-block">
        ← Back to payments
      </Link>
      <h1 className="font-display text-3xl mb-2">Payment for order {payment.orderId.slice(0, 8)}</h1>
      <p className="text-[13px] text-muted mb-6">{payment.orderStatus.replace("_", " ")}</p>

      {!razorpayEnabled && (
        <p className="text-[13px] text-clay border border-clay px-4 py-2 mb-6">
          Payments are currently disabled in Settings — new orders cannot be paid for until this is re-enabled. This
          doesn't affect refunds on already-paid orders.
        </p>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <section className="border border-line bg-surface p-5">
          <h2 className="text-[11px] uppercase tracking-wide text-muted mb-3">Identifiers</h2>
          <dl className="text-[13px] space-y-1.5">
            <Row label="Order ID" value={<span className="font-mono text-[12px]">{payment.orderId}</span>} />
            <Row label="Razorpay order" value={payment.razorpayOrderId ?? "—"} />
            <Row label="Razorpay payment" value={payment.razorpayPaymentId ?? "—"} />
          </dl>
          <Link
            to={`/admin/orders/${payment.orderId}`}
            className="text-[11px] uppercase tracking-wide text-muted hover:text-ink border border-line px-3 py-1.5 mt-3 inline-block"
          >
            View full order
          </Link>
        </section>

        <section className="border border-line bg-surface p-5">
          <h2 className="text-[11px] uppercase tracking-wide text-muted mb-3">Customer & amount</h2>
          <dl className="text-[13px] space-y-1.5">
            <Row label="Email" value={payment.customerEmail ?? "—"} />
            <Row label="Phone" value={payment.customerPhone ?? "—"} />
            <Row label="Amount" value={`₹${payment.amount}`} />
            <Row label="Created" value={new Date(payment.createdAt).toLocaleString()} />
          </dl>
          <Link
            to={`/admin/customers/${payment.userId}`}
            className="text-[11px] uppercase tracking-wide text-muted hover:text-ink border border-line px-3 py-1.5 mt-3 inline-block"
          >
            View customer
          </Link>
        </section>

        <section className="border border-line bg-surface p-5 md:col-span-2">
          <h2 className="text-[11px] uppercase tracking-wide text-muted mb-3">Refund history</h2>
          {payment.refunds.length === 0 ? (
            <p className="text-muted text-[13px] mb-4">No refund has been attempted for this order.</p>
          ) : (
            <ul className="text-[13px] space-y-2 mb-4">
              {payment.refunds.map((r) => (
                <li key={r.id} className="border-b border-line last:border-0 pb-2 last:pb-0">
                  <span className={r.status === "SUCCEEDED" ? "text-moss" : r.status === "FAILED" ? "text-clay" : "text-muted"}>
                    {r.status}
                  </span>{" "}
                  · ₹{r.amount} · {r.reason} · {new Date(r.createdAt).toLocaleString()}
                  {r.razorpayRefundId && <span className="text-muted"> · {r.razorpayRefundId}</span>}
                  {r.failureReason && <p className="text-muted text-[11px] mt-0.5">{r.failureReason}</p>}
                </li>
              ))}
            </ul>
          )}

          {!canRefund ? (
            <p className="text-muted text-[13px]">
              This order isn't eligible for a refund in its current state ({payment.orderStatus.replace("_", " ")}).
            </p>
          ) : hasInFlightRefund ? (
            <p className="text-muted text-[13px]">A refund is already in progress for this order.</p>
          ) : !refundDialogOpen ? (
            <button
              onClick={() => setRefundDialogOpen(true)}
              className="text-[11px] uppercase tracking-wide border border-clay text-clay px-4 py-2 hover:bg-clay hover:text-surface"
            >
              Refund order
            </button>
          ) : (
            <div className="border border-line p-4 bg-bg max-w-md">
              <p className="text-[13px] font-medium mb-1">Refund ₹{payment.amount}</p>
              <label className="text-[11px] text-muted uppercase tracking-wide">Reason</label>
              <textarea
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="Customer requested cancellation"
                className="border border-line px-3 py-2 text-[13px] bg-surface w-full mt-1 mb-3"
                rows={2}
              />
              <p className="text-[11px] text-muted mb-3">This action will initiate a real Razorpay refund.</p>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setRefundDialogOpen(false);
                    setRefundReason("");
                  }}
                  disabled={refundOrder.isPending}
                  className="text-[11px] uppercase tracking-wide border border-line text-muted px-4 py-2 disabled:opacity-40"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRefund}
                  disabled={refundOrder.isPending}
                  className="text-[11px] uppercase tracking-wide border border-clay bg-clay text-surface px-4 py-2 disabled:opacity-40"
                >
                  {refundOrder.isPending ? "Processing..." : "Confirm Refund"}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  );
}
