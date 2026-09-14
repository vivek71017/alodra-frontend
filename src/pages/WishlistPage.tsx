import { Link } from "react-router-dom";
import { Heart, Plus, X } from "lucide-react";
import { useWishlist, useRemoveFromWishlist } from "../hooks/useWishlist";
import { useAddToCart } from "../hooks/useCart";
import { useToast } from "../store/ToastContext";
import { useUi } from "../store/UiContext";
import { ProductImage } from "../components/ProductImage";

export function WishlistPage() {
  const { data: products, isLoading } = useWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  const addToCart = useAddToCart();
  const { showToast } = useToast();
  const { openCart } = useUi();

  return (
    <section className="max-w-4xl mx-auto px-5 py-12">
      <h1 className="font-display text-3xl mb-8">Your wishlist</h1>

      {isLoading && <p className="text-muted">Loading...</p>}

      {!isLoading && (products?.length ?? 0) === 0 && (
        <div className="text-center py-16">
          <Heart size={28} className="mx-auto mb-3 text-clay" />
          <p className="text-muted mb-4">Nothing saved yet.</p>
          <Link to="/shop" className="text-moss underline">
            Browse products
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {products?.map((p) => (
          <div key={p.id} className="border border-line bg-surface flex flex-col">
            <Link to={`/product/${p.slug}`} className="h-32 flex items-center justify-center bg-bg">
              <ProductImage src={p.imageUrl} alt={p.name} className="h-full w-full object-cover" placeholderSize={40} />
            </Link>
            <div className="p-3 flex flex-col gap-2 flex-1">
              <Link to={`/product/${p.slug}`} className="text-[13px] font-medium hover:underline line-clamp-1">
                {p.name}
              </Link>
              <span className="font-mono text-[13px]">₹{p.price}</span>
              <div className="mt-auto flex items-center justify-between">
                <button
                  onClick={() =>
                    addToCart.mutate(
                      { productId: p.id, quantity: 1 },
                      { onSuccess: () => { showToast(`${p.name} added to bag`, "success"); openCart(); } }
                    )
                  }
                  disabled={p.stockQuantity === 0}
                  className="flex items-center gap-1 text-[11px] uppercase text-moss hover:text-ink disabled:opacity-40"
                >
                  <Plus size={12} /> Add
                </button>
                <button
                  onClick={() => removeFromWishlist.mutate(p.id, { onSuccess: () => showToast("Removed from wishlist") })}
                  className="text-muted hover:text-ink"
                  aria-label={`Remove ${p.name} from wishlist`}
                >
                  <X size={13} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
