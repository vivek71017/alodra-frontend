import { useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2, CheckCircle2 } from "lucide-react";
import { useMyOrder } from "../hooks/useOrders";

const STATUS_LABEL: Record<string, string> = {
  PENDING_PAYMENT: "Awaiting payment confirmation",
  PAID: "Paid",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

export function OrderDetailPage() {
  const { id } = useParams();
  const { data: order, isLoading } = useMyOrder(id);

  if (isLoading) return <div className="max-w-3xl mx-auto px-5 py-24 text-muted">Loading...</div>;
  if (!order) return <div className="max-w-3xl mx-auto px-5 py-24 text-muted">Order not found.</div>;

  const isPending = order.status === "PENDING_PAYMENT";

  return (
    <section className="max-w-3xl mx-auto px-5 py-12">
      <h1 className="font-display text-3xl mb-4">Order {order.id.slice(0, 8)}</h1>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className={`flex items-center gap-2 border px-4 py-3 mb-8 text-[13px] ${
          isPending ? "border-clay text-clay bg-clay/5" : "border-moss text-moss bg-moss/5"
        }`}
      >
        {isPending ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle2 size={15} />}
        <span>
          {STATUS_LABEL[order.status] ?? order.status}
          {isPending && " — this updates automatically once your payment provider confirms."}
        </span>
      </motion.div>

      <div className="flex flex-col gap-3 mb-8">
        {order.items.map((item) => (
          <div key={item.productId} className="flex items-center justify-between border-b border-line pb-3">
            <div>
              <p>{item.productName}</p>
              <p className="text-[12px] text-muted">Qty {item.quantity}</p>
            </div>
            <span className="font-mono">₹{item.lineTotal}</span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between text-lg">
        <span>Total</span>
        <span className="font-mono">₹{order.subtotal}</span>
      </div>
    </section>
  );
}
