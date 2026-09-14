import { useState } from "react";
import { api } from "../lib/api";
import type { TrackOrderResponse } from "../types";

const STATUS_LABEL: Record<string, string> = {
  PENDING_PAYMENT: "Awaiting payment",
  PAID: "Paid",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

export function TrackOrderPage() {
  const [orderId, setOrderId] = useState("");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<TrackOrderResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const { data } = await api.post<TrackOrderResponse>("/api/v1/orders/track", { orderId, phone });
      setResult(data);
    } catch (err: any) {
      setError(err?.response?.data?.error ?? "No order found with that id and phone number");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-lg mx-auto px-5 py-16">
      <h1 className="font-display text-3xl mb-2">Track your order</h1>
      <p className="text-[13px] text-muted mb-8">
        Enter your order id (from your confirmation email) and the phone number used at checkout.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          required
          placeholder="Order id"
          value={orderId}
          onChange={(e) => setOrderId(e.target.value)}
          className="border border-line px-4 py-3 bg-surface font-mono text-[13px]"
        />
        <input
          required
          placeholder="Phone number used at checkout"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="border border-line px-4 py-3 bg-surface"
        />
        {error && <p className="text-[13px] text-red-700">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="bg-ink text-surface py-3.5 text-[13px] uppercase tracking-wide hover:bg-moss transition-colors disabled:opacity-40"
        >
          {loading ? "Looking up..." : "Track order"}
        </button>
      </form>

      {result && (
        <div className="mt-10 border border-line bg-surface p-5">
          <p className="text-[13px] uppercase tracking-wide text-clay mb-4">
            {STATUS_LABEL[result.status] ?? result.status}
          </p>
          <div className="flex flex-col gap-2 mb-4">
            {result.items.map((item) => (
              <div key={item.productId} className="flex justify-between text-[13px]">
                <span className="text-muted">
                  {item.productName} ×{item.quantity}
                </span>
                <span className="font-mono">₹{item.lineTotal}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between border-t border-line pt-3 text-[14px]">
            <span>Total</span>
            <span className="font-mono">₹{result.total}</span>
          </div>
        </div>
      )}
    </section>
  );
}
