import { Link } from "react-router-dom";
import { useCart, useRemoveCartItem, useUpdateCartItem } from "../hooks/useCart";

export function CartPage() {
  const { data: cart, isLoading } = useCart();
  const updateItem = useUpdateCartItem();
  const removeItem = useRemoveCartItem();

  if (isLoading) return <div className="max-w-4xl mx-auto px-5 py-24 text-muted">Loading...</div>;

  return (
    <section className="max-w-4xl mx-auto px-5 py-12">
      <h1 className="font-display text-3xl mb-8">Your bag</h1>

      {(cart?.items.length ?? 0) === 0 ? (
        <div className="text-center py-16">
          <p className="text-muted mb-4">Your bag is empty.</p>
          <Link to="/shop" className="text-moss underline">
            Continue shopping
          </Link>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-4 mb-8">
            {cart?.items.map((item) => (
              <div key={item.productId} className="flex items-center justify-between border border-line bg-surface p-4">
                <div>
                  <p className="font-medium">{item.productName}</p>
                  <p className="font-mono text-[13px] text-muted">₹{item.unitPrice} each</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 border border-line rounded-full px-2 py-1">
                    <button onClick={() => updateItem.mutate({ productId: item.productId, quantity: item.quantity - 1 })}>
                      −
                    </button>
                    <span className="w-6 text-center font-mono">{item.quantity}</span>
                    <button onClick={() => updateItem.mutate({ productId: item.productId, quantity: item.quantity + 1 })}>
                      +
                    </button>
                  </div>
                  <span className="font-mono w-20 text-right">₹{item.lineTotal}</span>
                  <button onClick={() => removeItem.mutate(item.productId)} className="text-muted hover:text-ink text-[13px]">
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between mb-6 text-lg">
            <span>Subtotal</span>
            <span className="font-mono">₹{cart?.subtotal}</span>
          </div>

          <Link to="/checkout" className="block text-center bg-ink text-surface py-3.5 text-[13px] uppercase tracking-wide hover:bg-moss transition-colors">
            Proceed to checkout
          </Link>
        </>
      )}
    </section>
  );
}
