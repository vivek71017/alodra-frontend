import { Link } from "react-router-dom";
import { useMyOrders } from "../hooks/useOrders";

const STATUS_LABEL: Record<string, string> = {
  PENDING_PAYMENT: "Awaiting payment",
  PAID: "Paid",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

export function MyOrdersPage() {
  const { data, isLoading } = useMyOrders();

  return (
    <section className="max-w-3xl mx-auto px-5 py-12">
      <h1 className="font-display text-3xl mb-8">Your orders</h1>

      {isLoading && <p className="text-muted">Loading...</p>}
      {!isLoading && (data?.content.length ?? 0) === 0 && <p className="text-muted">No orders yet.</p>}

      <div className="flex flex-col gap-3">
        {data?.content.map((order) => (
          <Link
            key={order.id}
            to={`/account/orders/${order.id}`}
            className="flex items-center justify-between border border-line bg-surface px-5 py-4 hover:border-ink transition-colors"
          >
            <div>
              <p className="font-mono text-[12px] text-muted">
  Order ID: {order.id}
</p>
              <p className="text-[13px] text-muted">{new Date(order.createdAt).toLocaleDateString()}</p>
            </div>
            <span className="text-[12px] uppercase tracking-wide">{STATUS_LABEL[order.status] ?? order.status}</span>
            <span className="font-mono">₹{order.subtotal}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
