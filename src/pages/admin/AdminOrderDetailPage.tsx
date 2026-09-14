import type { ReactNode } from "react";
import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  useAdminOrderDetail,
  useUpdateOrderStatus,
  useRefundOrder,
  useOrderRefunds,
  validNextStatuses,
} from "../../hooks/useAdmin";
import { useToast } from "../../store/ToastContext";
import type { OrderStatus } from "../../types";

const STATUS_COLOR: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "text-muted",
  PAID: "text-moss",
  PROCESSING: "text-moss",
  SHIPPED: "text-moss",
  DELIVERED: "text-moss",
  CANCELLED: "text-clay",
  REFUNDED: "text-clay",
};

const PAYMENT_STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Awaiting payment",
  PAID: "Paid",
  PROCESSING: "Paid",
  SHIPPED: "Paid",
  DELIVERED: "Paid",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

// Mirrors OrderService's REFUND_ELIGIBLE_STATUSES — a client-side hint only, driving
// which button to show. The backend re-checks this independently and is authoritative;
// see RefundTransactionService#prepareRefundRequest.
const REFUND_ELIGIBLE_STATUSES: OrderStatus[] = ["PAID", "PROCESSING", "SHIPPED", "DELIVERED"];

export function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading, isError } = useAdminOrderDetail(id);
  const { data: refunds } = useOrderRefunds(id);
  const updateStatus = useUpdateOrderStatus();
  const refundOrder = useRefundOrder();
  const { showToast } = useToast();
  const [confirmingStatus, setConfirmingStatus] = useState<OrderStatus | null>(null);
  const [refundDialogOpen, setRefundDialogOpen] = useState(false);
  const [refundReason, setRefundReason] = useState("");

  if (isLoading) return <p className="text-muted">Loading...</p>;
  if (isError || !order) return <p className="text-[13px] text-red-700">Couldn't load this order.</p>;

  const handleStatusChange = (newStatus: OrderStatus) => {
    if (confirmingStatus !== newStatus) {
      setConfirmingStatus(newStatus);
      return;
    }
    updateStatus.mutate(
      { id: order.id, status: newStatus },
      {
        onSuccess: () => showToast(`Order moved to ${newStatus.replace("_", " ")}`, "success"),
        onError: (err: any) => showToast(err?.response?.data?.error ?? "Could not update order status", "error"),
      }
    );
    setConfirmingStatus(null);
  };

  const handleRefund = () => {
    if (!refundReason.trim()) {
      showToast("Please enter a reason for this refund", "error");
      return;
    }
    refundOrder.mutate(
      { id: order.id, reason: refundReason.trim() },
      {
        onSuccess: (result) => {
          if (result.status === "SUCCEEDED") {
            showToast(`Refund succeeded. Refund ID: ${result.razorpayRefundId}`, "success");
          } else if (result.status === "PROCESSING") {
            showToast("Refund initiated with Razorpay — it hasn't fully completed yet. Check back shortly.", "success");
          } else {
            showToast("Refund failed. No refund was recorded as successful.", "error");
          }
          setRefundDialogOpen(false);
          setRefundReason("");
        },
        onError: (err: any) => {
          showToast(err?.response?.data?.error ?? "Refund failed. No refund was recorded as successful.", "error");
        },
      }
    );
  };

  const nextStatuses = validNextStatuses(order.status);
  const canRefund = REFUND_ELIGIBLE_STATUSES.includes(order.status);
  const hasInFlightRefund = refunds?.some((r) => r.status === "REQUESTED" || r.status === "PROCESSING") ?? false;

  return (
    <div>
      <Link to="/admin/orders" className="text-[13px] text-muted hover:text-ink mb-4 inline-block">
        ← Back to orders
      </Link>
      <h1 className="font-display text-3xl mb-2">Order {order.id.slice(0, 8)}</h1>
      <p className={`text-[13px] mb-6 ${STATUS_COLOR[order.status]}`}>{order.status.replace("_", " ")}</p>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Overview */}
        <section className="border border-line bg-surface p-5">
          <h2 className="text-[11px] uppercase tracking-wide text-muted mb-3">Overview</h2>
          <dl className="text-[13px] space-y-1.5">
            <Row label="Order ID" value={<span className="font-mono text-[12px]">{order.id}</span>} />
            <Row label="Placed" value={new Date(order.createdAt).toLocaleString()} />
            <Row label="Last updated" value={new Date(order.updatedAt).toLocaleString()} />
            <Row label="Total" value={`₹${order.total}`} />
          </dl>
        </section>

        {/* Customer */}
        <section className="border border-line bg-surface p-5">
          <h2 className="text-[11px] uppercase tracking-wide text-muted mb-3">Customer</h2>
          <dl className="text-[13px] space-y-1.5">
            <Row label="Email" value={order.customerEmail ?? "—"} />
            <Row label="Phone" value={order.customerPhone ?? "—"} />
          </dl>
          <Link
            to={`/admin/customers/${order.userId}`}
            className="text-[11px] uppercase tracking-wide text-muted hover:text-ink border border-line px-3 py-1.5 mt-3 inline-block"
          >
            View customer
          </Link>
        </section>

        {/* Status workflow */}
        <section className="border border-line bg-surface p-5 md:col-span-2">
          <h2 className="text-[11px] uppercase tracking-wide text-muted mb-3">Status</h2>
          {nextStatuses.length === 0 ? (
            <p className="text-muted text-[13px]">
              {order.status === "REFUNDED" || order.status === "CANCELLED"
                ? "This order is in a final state — no further transitions are available."
                : "No further status transitions are available for this order."}
            </p>
          ) : (
            <div className="flex flex-wrap gap-3">
              {nextStatuses.map((s) => (
                <button
                  key={s}
                  onClick={() => handleStatusChange(s)}
                  disabled={updateStatus.isPending}
                  className={`text-[11px] uppercase tracking-wide border px-4 py-2 disabled:opacity-40 ${
                    confirmingStatus === s ? "border-ink bg-ink text-surface" : "border-line text-muted hover:text-ink"
                  }`}
                >
                  {confirmingStatus === s ? `Confirm: mark ${s.replace("_", " ")}` : `Mark as ${s.replace("_", " ")}`}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Refunds */}
        <section className="border border-line bg-surface p-5 md:col-span-2">
          <h2 className="text-[11px] uppercase tracking-wide text-muted mb-3">Refund</h2>

          {refunds && refunds.length > 0 && (
            <ul className="text-[13px] space-y-2 mb-4">
              {refunds.map((r) => (
                <li key={r.id} className="border-b border-line last:border-0 pb-2 last:pb-0">
                  <span
                    className={
                      r.status === "SUCCEEDED" ? "text-moss" : r.status === "FAILED" ? "text-clay" : "text-muted"
                    }
                  >
                    {r.status}
                  </span>{" "}
                  · ₹{r.amount} · {new Date(r.createdAt).toLocaleString()}
                  {r.razorpayRefundId && <span className="text-muted"> · {r.razorpayRefundId}</span>}
                  {r.failureReason && <p className="text-muted text-[11px] mt-0.5">{r.failureReason}</p>}
                </li>
              ))}
            </ul>
          )}

          {!canRefund ? (
            <p className="text-muted text-[13px]">
              This order isn't eligible for a refund in its current state ({order.status.replace("_", " ")}).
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
              <p className="text-[13px] font-medium mb-1">Refund Order {order.id.slice(0, 8)}</p>
              <p className="text-[13px] text-muted mb-3">
                Amount: <span className="font-mono">₹{order.total}</span>
              </p>
              <label className="text-[11px] text-muted uppercase tracking-wide">Reason</label>
              <textarea
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="Customer requested cancellation"
                className="border border-line px-3 py-2 text-[13px] bg-surface w-full mt-1 mb-3"
                rows={2}
              />
              <p className="text-[11px] text-muted mb-3">
                This action will initiate a real Razorpay refund for the customer.
              </p>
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

        {/* Items */}
        <section className="border border-line bg-surface p-5 md:col-span-2">
          <h2 className="text-[11px] uppercase tracking-wide text-muted mb-3">Items</h2>
          <table className="w-full text-[13px]">
            <thead>
              <tr className="border-b border-line text-left text-muted uppercase text-[11px] tracking-wide">
                <th className="py-2">Product</th>
                <th className="py-2">Qty</th>
                <th className="py-2">Unit price</th>
                <th className="py-2">Line total</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, i) => (
                <tr key={i} className="border-b border-line last:border-0">
                  <td className="py-2">{item.productName}</td>
                  <td className="py-2">{item.quantity}</td>
                  <td className="py-2 font-mono">₹{item.unitPrice}</td>
                  <td className="py-2 font-mono">₹{item.lineTotal}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-[11px] text-muted mt-2">
            These are the prices captured at the time this order was placed — they don't change if the product's
            current price changes later.
          </p>
        </section>

        {/* Pricing */}
        <section className="border border-line bg-surface p-5">
          <h2 className="text-[11px] uppercase tracking-wide text-muted mb-3">Pricing</h2>
          <dl className="text-[13px] space-y-1.5">
            <Row label="Subtotal" value={`₹${order.subtotal}`} />
            {order.couponCode && <Row label={`Coupon (${order.couponCode})`} value={`-₹${order.discountAmount}`} />}
            <Row label="Shipping" value={`₹${order.shippingFee}`} />
            <Row label="Total" value={<strong>₹{order.total}</strong>} />
          </dl>
        </section>

        {/* Payment */}
        <section className="border border-line bg-surface p-5">
          <h2 className="text-[11px] uppercase tracking-wide text-muted mb-3">Payment</h2>
          <dl className="text-[13px] space-y-1.5">
            <Row label="Status" value={PAYMENT_STATUS_LABEL[order.status]} />
            <Row label="Provider" value="Razorpay" />
            <Row label="Reference" value={order.razorpayOrderId ?? "—"} />
          </dl>
          <p className="text-[11px] text-muted mt-3">
            This application doesn't have a separate payment record beyond the order and its refund history above —
            there's no dedicated payment-confirmed timestamp beyond "last updated" above.
          </p>
        </section>

        {/* Shipping address */}
        <section className="border border-line bg-surface p-5 md:col-span-2">
          <h2 className="text-[11px] uppercase tracking-wide text-muted mb-3">Shipping address</h2>
          <p className="text-[13px]">
            {order.shippingAddress.recipientName} · {order.shippingAddress.phone}
          </p>
          <p className="text-[13px] text-muted">
            {order.shippingAddress.line1}
            {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ""}, {order.shippingAddress.city},{" "}
            {order.shippingAddress.state} {order.shippingAddress.postalCode}, {order.shippingAddress.country}
          </p>
          <p className="text-[11px] text-muted mt-2">
            This is the address captured when the order was placed — it won't reflect any changes the customer has
            made to their saved addresses since.
          </p>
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
