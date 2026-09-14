import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { useCart } from "../hooks/useCart";
import { useCheckout, useCreateRazorpayOrder } from "../hooks/useOrders";
import { useValidateCoupon } from "../hooks/useCoupon";
import { loadRazorpayScript } from "../lib/razorpay";
import { useToast } from "../store/ToastContext";
import type { CouponPreview, OrderResponse, ShippingAddressInput } from "../types";

const EMPTY_ADDRESS: ShippingAddressInput = {
  recipientName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "IN",
};

type Step = "address" | "payment";

function OrderSummary({ order, couponPreview }: { order: OrderResponse | null; couponPreview: CouponPreview | null }) {
  const { data: cart } = useCart();
  // Once an order exists, the cart has already been cleared server-side by checkout —
  // show the order's own (frozen) line items instead of the now-empty live cart.
  const items = order?.items.map((i) => ({ productId: i.productId, productName: i.productName, quantity: i.quantity, lineTotal: i.lineTotal })) ?? cart?.items ?? [];
  const subtotal = order?.subtotal ?? cart?.subtotal ?? 0;
  const discount = order?.discountAmount ?? couponPreview?.discountAmount ?? 0;
  const shippingFee = order?.shippingFee;
  const total = order?.total ?? couponPreview?.newTotal ?? subtotal;

  return (
    <aside className="border border-line bg-surface p-5 h-fit sticky top-24">
      <h2 className="font-display text-lg mb-4">Order summary</h2>
      <div className="flex flex-col gap-3 mb-4">
        {items.map((item) => (
          <div key={item.productId} className="flex justify-between text-[13px]">
            <span className="text-muted">
              {item.productName} <span className="font-mono">×{item.quantity}</span>
            </span>
            <span className="font-mono">₹{item.lineTotal}</span>
          </div>
        ))}
      </div>
      <div className="border-t border-line pt-3 flex flex-col gap-1.5">
        <div className="flex justify-between text-[13px] text-muted">
          <span>Subtotal</span>
          <span className="font-mono">₹{subtotal}</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-[13px] text-moss">
            <span>Discount{order?.couponCode ? ` (${order.couponCode})` : couponPreview ? ` (${couponPreview.code})` : ""}</span>
            <span className="font-mono">-₹{discount}</span>
          </div>
        )}
        {/* Shipping only known once the order exists — before that, the address form
            hasn't been submitted yet, so there's nothing to compute it from. */}
        {shippingFee !== undefined && (
          <div className="flex justify-between text-[13px] text-muted">
            <span>Shipping</span>
            <span className="font-mono">{shippingFee === 0 ? "Free" : `₹${shippingFee}`}</span>
          </div>
        )}
        <div className="flex justify-between text-[15px] pt-1">
          <span>Total</span>
          <span className="font-mono">₹{total}</span>
        </div>
        {shippingFee === undefined && (
          <p className="text-[11px] text-muted pt-1">Flat ₹50 shipping, free above ₹499 — added at the next step.</p>
        )}
      </div>
    </aside>
  );
}

function StepIndicator({ step }: { step: Step }) {
  const steps: { key: Step; label: string }[] = [
    { key: "address", label: "Address" },
    { key: "payment", label: "Payment" },
  ];
  const activeIndex = steps.findIndex((s) => s.key === step);

  return (
    <div className="flex items-center gap-3 mb-8">
      {steps.map((s, i) => (
        <div key={s.key} className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div
              className={`h-6 w-6 rounded-full flex items-center justify-center text-[11px] font-mono ${
                i < activeIndex ? "bg-moss text-white" : i === activeIndex ? "bg-ink text-surface" : "bg-line text-muted"
              }`}
            >
              {i < activeIndex ? <Check size={12} /> : i + 1}
            </div>
            <span className={`text-[12px] uppercase tracking-wide ${i === activeIndex ? "text-ink" : "text-muted"}`}>
              {s.label}
            </span>
          </div>
          {i < steps.length - 1 && <div className="w-6 h-px bg-line" />}
        </div>
      ))}
    </div>
  );
}

export function CheckoutPage() {
  const [step, setStep] = useState<Step>("address");
  const [address, setAddress] = useState<ShippingAddressInput>(EMPTY_ADDRESS);
  const [order, setOrder] = useState<OrderResponse | null>(null);
  const [razorpayLaunching, setRazorpayLaunching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const [couponPreview, setCouponPreview] = useState<CouponPreview | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { data: cart } = useCart();

  const checkout = useCheckout();
  const createRazorpayOrder = useCreateRazorpayOrder();
  const validateCoupon = useValidateCoupon();

  const field = (key: keyof ShippingAddressInput) => ({
    value: address[key] ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setAddress((a) => ({ ...a, [key]: e.target.value })),
  });

  const applyCoupon = async () => {
    if (!couponInput.trim() || !cart) return;
    setCouponError(null);
    try {
      const preview = await validateCoupon.mutateAsync({ code: couponInput.trim(), subtotal: cart.subtotal });
      setCouponPreview(preview);
    } catch (err: any) {
      setCouponPreview(null);
      setCouponError(err?.response?.data?.error ?? "That coupon isn't valid");
    }
  };

  const submitAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const createdOrder = await checkout.mutateAsync({
        shippingAddress: address,
        couponCode: couponPreview?.code,
      });
      setOrder(createdOrder);
      setStep("payment");
    } catch (err: any) {
      setError(err?.response?.data?.error ?? "Could not start checkout. Please review your cart and try again.");
    }
  };

  const payWithRazorpay = async () => {
    if (!order) return;
    setError(null);
    setRazorpayLaunching(true);
    try {
      const [razorpayOrder] = await Promise.all([createRazorpayOrder.mutateAsync(order.id), loadRazorpayScript()]);

      const rzp = new window.Razorpay({
        key: razorpayOrder.razorpayKeyId,
        amount: razorpayOrder.amountPaise,
        currency: razorpayOrder.currency,
        order_id: razorpayOrder.razorpayOrderId,
        name: "Alodra",
        description: `Order ${order.id.slice(0, 8)}`,
        prefill: { name: address.recipientName, contact: address.phone },
        theme: { color: "#57614A" },
        handler: () => {
          // Razorpay confirms success client-side, but the order only actually flips to
          // PAID once Razorpay's webhook reaches the backend (signature-verified there) —
          // see PaymentService.handleRazorpayWebhook. The order page polls and reflects
          // that update as soon as it arrives, rather than this handler marking it paid.
          showToast("Payment received — confirming with Razorpay...", "success");
          navigate(`/account/orders/${order.id}`);
        },
        modal: {
          ondismiss: () => setRazorpayLaunching(false),
        },
      });
      rzp.open();
    } catch (err: any) {
      setError(err?.response?.data?.error ?? "Could not start payment. Please try again.");
      setRazorpayLaunching(false);
    }
  };

  return (
    <section className="max-w-4xl mx-auto px-5 py-12 grid md:grid-cols-[1fr_320px] gap-10">
      <div>
        <h1 className="font-display text-3xl mb-2">Checkout</h1>
        <StepIndicator step={step} />

        {step === "address" && (
          <motion.form
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={submitAddress}
            className="flex flex-col gap-4"
          >
            <input required placeholder="Full name" className="border border-line px-4 py-3 bg-surface" {...field("recipientName")} />
            <input required placeholder="Phone" className="border border-line px-4 py-3 bg-surface" {...field("phone")} />
            <input required placeholder="Address line 1" className="border border-line px-4 py-3 bg-surface" {...field("line1")} />
            <input placeholder="Address line 2 (optional)" className="border border-line px-4 py-3 bg-surface" {...field("line2")} />
            <div className="grid grid-cols-2 gap-4">
              <input required placeholder="City" className="border border-line px-4 py-3 bg-surface" {...field("city")} />
              <input required placeholder="State" className="border border-line px-4 py-3 bg-surface" {...field("state")} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <input required placeholder="Postal code" className="border border-line px-4 py-3 bg-surface" {...field("postalCode")} />
              <input required placeholder="Country (ISO-2, e.g. IN)" maxLength={2} className="border border-line px-4 py-3 bg-surface uppercase" {...field("country")} />
            </div>

            <div className="flex gap-2">
              <input
                placeholder="Coupon code"
                value={couponInput}
                onChange={(e) => {
                  setCouponInput(e.target.value.toUpperCase());
                  setCouponPreview(null);
                  setCouponError(null);
                }}
                className="flex-1 border border-line px-4 py-3 bg-surface uppercase"
              />
              <button
                type="button"
                onClick={applyCoupon}
                disabled={validateCoupon.isPending || !couponInput.trim()}
                className="border border-line px-5 text-[12px] uppercase tracking-wide hover:border-ink transition-colors disabled:opacity-40"
              >
                {validateCoupon.isPending ? "..." : couponPreview ? "Applied" : "Apply"}
              </button>
            </div>
            {couponError && <p className="text-[13px] text-red-700">{couponError}</p>}
            {couponPreview && (
              <p className="text-[13px] text-moss">
                {couponPreview.code} applied — you save ₹{couponPreview.discountAmount}
              </p>
            )}

            {error && <p className="text-[13px] text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={checkout.isPending}
              className="bg-ink text-surface py-3.5 text-[13px] uppercase tracking-wide hover:bg-moss transition-colors disabled:opacity-40 mt-2"
            >
              {checkout.isPending ? "Placing order..." : "Continue to payment"}
            </button>
          </motion.form>
        )}

        {step === "payment" && order && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-4">
            <p className="text-[13px] text-muted mb-2">
              Order placed. Pay ₹{order.total} with Razorpay — UPI, cards, netbanking, or wallets.
            </p>

            <button
              onClick={payWithRazorpay}
              disabled={razorpayLaunching}
              className="bg-ink text-surface py-3.5 text-[13px] uppercase tracking-wide hover:bg-moss transition-colors disabled:opacity-40"
            >
              {razorpayLaunching ? "Opening Razorpay..." : `Pay ₹${order.total} with Razorpay`}
            </button>

            {error && <p className="text-[13px] text-red-700">{error}</p>}
          </motion.div>
        )}
      </div>

      <OrderSummary order={order} couponPreview={couponPreview} />
    </section>
  );
}
