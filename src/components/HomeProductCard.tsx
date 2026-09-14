import { Link } from "react-router-dom";
import { Heart, Plus } from "lucide-react";
import { motion } from "framer-motion";
import type { Product } from "../types";
import { useAddToCart } from "../hooks/useCart";
import { useUi } from "../store/UiContext";
import { useToast } from "../store/ToastContext";
import {
  useAddToWishlist,
  useIsWishlisted,
  useRemoveFromWishlist,
} from "../hooks/useWishlist";
import { useAuth } from "../hooks/useAuth";
import { ProductImage } from "./ProductImage";

const BADGE_STYLES: Record<string, string> = {
  New: "bg-moss text-white",
  Bestseller: "bg-clay text-white",
};

export function HomeProductCard({
  product,
}: {
  product: Product;
}) {
  const addToCart = useAddToCart();
  const { openCart } = useUi();
  const { showToast } = useToast();
  const { isAuthenticated } = useAuth();

  const isWishlisted = useIsWishlisted(product.id);
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();

  const handleAdd = () => {
    addToCart.mutate(
      {
        productId: product.id,
        quantity: 1,
      },
      {
        onSuccess: () => {
          showToast(`${product.name} added to bag`, "success");
          openCart();
        },
        onError: (err: any) => {
          showToast(
            err?.response?.data?.error ??
              "Could not add that to your bag",
            "error"
          );
        },
      }
    );
  };

  const toggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      showToast(
        "Log in to save items to your wishlist",
        "info"
      );
      return;
    }

    if (isWishlisted) {
      removeFromWishlist.mutate(product.id, {
        onSuccess: () => {
          showToast("Removed from wishlist");
        },
      });
    } else {
      addToWishlist.mutate(product.id, {
        onSuccess: () => {
          showToast("Saved to wishlist", "success");
        },
      });
    }
  };

  return (
    <motion.article
      className="group min-w-0"
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.45,
        ease: "easeOut",
      }}
      whileHover={{
        y: -5,
      }}
    >
      {/* =========================================================
          PRODUCT IMAGE
      ========================================================= */}
      <div
        className="
          relative
          overflow-hidden
          bg-gradient-to-b
          from-surface
          to-bg
          aspect-[4/3]
        "
      >
        <Link
          to={`/product/${product.slug}`}
          className="
            block
            h-full
            w-full
          "
        >
          <motion.div
            className="h-full w-full"
            whileHover={{ scale: 1.035 }}
            transition={{
              duration: 0.7,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <ProductImage
              src={product.imageUrl}
              alt={product.name}
              className="
               h-full
              w-full
              object-contain
              p-6
              sm:p-7
              lg:p-8
              "
            />
          </motion.div>
        </Link>

        {/* =======================================================
            BADGE
        ======================================================= */}
        {product.badges?.length > 0 && (
          <motion.div
            className="
              absolute
              top-3
              left-3
              flex
              flex-col
              gap-1
            "
            initial={{
              opacity: 0,
              x: -8,
            }}
            whileInView={{
              opacity: 1,
              x: 0,
            }}
            viewport={{
              once: true,
            }}
            transition={{
              duration: 0.35,
              delay: 0.1,
            }}
          >
            {product.badges
              .filter(
                (badge) => badge !== "Bestseller"
              )
              .slice(0, 1)
              .map((badge) => (
                <span
                  key={badge}
                  className={`
                    ${
                      BADGE_STYLES[badge] ??
                      "bg-ink text-surface"
                    }
                    px-2.5
                    py-1
                    text-[9px]
                    uppercase
                    tracking-[0.1em]
                    font-mono
                  `}
                >
                  {badge}
                </span>
              ))}
          </motion.div>
        )}

        {/* =======================================================
            WISHLIST
        ======================================================= */}
        <motion.button
          type="button"
          onClick={toggleWishlist}
          aria-label={
            isWishlisted
              ? "Remove from wishlist"
              : "Save to wishlist"
          }
          whileHover={{
            scale: 1.08,
          }}
          whileTap={{
            scale: 0.92,
          }}
          className="
            absolute
            top-3
            right-3
            h-10
            w-10
            rounded-full
            bg-surface/95
            backdrop-blur-sm
            flex
            items-center
            justify-center
            shadow-sm
            transition-shadow
            duration-300
            hover:shadow-md
          "
        >
          <motion.div
            animate={
              isWishlisted
                ? {
                    scale: [1, 1.25, 1],
                  }
                : {
                    scale: 1,
                  }
            }
            transition={{
              duration: 0.3,
            }}
          >
            <Heart
              size={17}
              strokeWidth={1.5}
              className={
                isWishlisted
                  ? "fill-clay text-clay"
                  : "text-ink"
              }
            />
          </motion.div>
        </motion.button>
      </div>

      {/* =========================================================
          PRODUCT INFORMATION
      ========================================================= */}
      <div
        className="
          pt-4
          flex
          flex-col
        "
      >
        {/* PRODUCT NAME */}
        <Link
          to={`/product/${product.slug}`}
          className="
            block
            font-display
            text-[16px]
            sm:text-[17px]
            leading-snug
            text-ink
            transition-colors
            duration-200
            hover:text-clay
          "
        >
          {product.name}
        </Link>

        {/* DESCRIPTION */}
        {product.description && (
          <p
            className="
              mt-1.5
              text-[11px]
              sm:text-[12px]
              text-muted
              leading-relaxed
              line-clamp-2
              min-h-[34px]
            "
          >
            {product.description}
          </p>
        )}

        {/* PRICE */}
        <div
          className="
            mt-3
            flex
            items-center
            justify-between
          "
        >
          <span
            className="
              font-mono
              text-[14px]
              sm:text-[15px]
              text-ink
            "
          >
            ₹{product.price}
          </span>
        </div>

        {/* =======================================================
            ADD TO BAG
        ======================================================= */}
        <motion.button
          type="button"
          onClick={handleAdd}
          disabled={
            addToCart.isPending ||
            product.stockQuantity === 0
          }
          whileHover={
            product.stockQuantity > 0
              ? {
                  scale: 1.01,
                }
              : undefined
          }
          whileTap={
            product.stockQuantity > 0
              ? {
                  scale: 0.98,
                }
              : undefined
          }
          className="
            mt-3
            w-full
            h-11
            flex
            items-center
            justify-center
            gap-2
            bg-moss
            text-white
            text-[10px]
            uppercase
            tracking-[0.12em]
            font-mono
            transition-colors
            duration-300
            hover:bg-ink
            disabled:opacity-40
            disabled:cursor-not-allowed
          "
        >
          <motion.span
            animate={
              addToCart.isPending
                ? {
                    rotate: 360,
                  }
                : {
                    rotate: 0,
                  }
            }
            transition={
              addToCart.isPending
                ? {
                    duration: 0.8,
                    repeat: Infinity,
                    ease: "linear",
                  }
                : {
                    duration: 0.2,
                  }
            }
          >
            <Plus
              size={14}
              strokeWidth={1.8}
            />
          </motion.span>

          {product.stockQuantity === 0
            ? "Out of stock"
            : addToCart.isPending
              ? "Adding..."
              : "Add to Bag"}
        </motion.button>
      </div>
    </motion.article>
  );
}