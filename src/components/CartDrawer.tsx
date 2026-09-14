import { AnimatePresence, motion } from "framer-motion";
import { X, Plus, Minus } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart, useRemoveCartItem, useUpdateCartItem } from "../hooks/useCart";
import { useUi } from "../store/UiContext";

export function CartDrawer() {
  const { cartOpen, closeCart } = useUi();
  const { data: cart, isLoading } = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 z-40"
            onClick={closeCart}
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.3 }}
            className="fixed right-0 top-0 h-full w-full sm:w-[400px] bg-surface z-50 flex flex-col"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-line">
              <h3 className="font-display text-xl">Your bag ({cart?.totalItems ?? 0})</h3>
              <button onClick={closeCart} aria-label="Close bag">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-4">
              {isLoading && <p className="text-[13px] text-muted text-center mt-6">Loading...</p>}
              {!isLoading && (cart?.items.length ?? 0) === 0 && (
                <p className="text-[13px] text-muted mt-6 text-center">Your bag is empty.</p>
              )}
              {cart?.items.map((item) => (
                <div key={item.productId} className="flex gap-3 pb-4 border-b border-line">
                  <div className="flex-1">
                    <p className="text-[13px] font-medium">{item.productName}</p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2 border border-line rounded-full px-2 py-0.5">
                        <button
                          onClick={() => updateItem.mutate({ productId: item.productId, quantity: item.quantity - 1 })}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="text-[12px] font-mono w-4 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateItem.mutate({ productId: item.productId, quantity: item.quantity + 1 })}
                          aria-label="Increase quantity"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <span className="font-mono text-[13px]">₹{item.lineTotal}</span>
                    </div>
                  </div>
                  <button onClick={() => removeItem.mutate(item.productId)} className="text-muted hover:text-ink" aria-label="Remove item">
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>

            <div className="px-5 py-5 border-t border-line">
              <div className="flex items-center justify-between mb-4 text-[14px]">
                <span className="text-muted">Subtotal</span>
                <span className="font-mono text-[16px]">₹{cart?.subtotal ?? 0}</span>
              </div>
              <Link
                to="/checkout"
                onClick={closeCart}
                aria-disabled={(cart?.items.length ?? 0) === 0}
                className={`block text-center w-full bg-ink text-surface py-3 text-[13px] uppercase tracking-wide hover:bg-moss transition-colors ${
                  (cart?.items.length ?? 0) === 0 ? "pointer-events-none opacity-40" : ""
                }`}
              >
                Checkout
              </Link>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
