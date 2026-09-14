import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Heart,
  Minus,
  Plus,
  ShoppingBag,
} from "lucide-react";
import { Product } from "../types";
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
import { ReviewsSection } from "./ReviewsSection";

type ProductCardProps = {
  product: Product;
};

export function ProductCard({
  product,
}: ProductCardProps) {
  const navigate = useNavigate();
  const addToCart = useAddToCart();

  const { openCart } = useUi();
  const { showToast } = useToast();
  const { isAuthenticated } = useAuth();

  const [qty, setQty] = useState(1);

  const isWishlisted = useIsWishlisted(product.id);

  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();

  const isOutOfStock = product.stockQuantity <= 0;

  const maxQty = Math.max(
    1,
    Math.min(product.stockQuantity, 10)
  );

  const decreaseQty = () => {
    setQty((current) =>
      Math.max(1, current - 1)
    );
  };

  const increaseQty = () => {
    setQty((current) =>
      Math.min(maxQty, current + 1)
    );
  };

  const toggleWishlist = () => {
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
          showToast(
            "Saved to wishlist",
            "success"
          );
        },
      });
    }
  };

  const handleAddToBag = () => {
    if (
      isOutOfStock ||
      addToCart.isPending
    ) {
      return;
    }

    addToCart.mutate(
      {
        productId: product.id,
        quantity: qty,
      },
      {
        onSuccess: () => {
          showToast(
            `${product.name} added to bag`,
            "success"
          );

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

  const handleBuyNow = () => {
    if (
      isOutOfStock ||
      addToCart.isPending
    ) {
      return;
    }

    addToCart.mutate(
      {
        productId: product.id,
        quantity: qty,
      },
      {
        onSuccess: () => {
        navigate("/checkout");
        },

        onError: (err: any) => {
          showToast(
            err?.response?.data?.error ??
              "Could not start checkout",
            "error"
          );
        },
      }
    );
  };

  return (
    <motion.article
      initial={{
        opacity: 0,
        y: 18,
      }}
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
        amount: 0.08,
      }}
      transition={{
        duration: 0.45,
        ease: "easeOut",
      }}
      className="
        group
        w-full
        overflow-hidden
        rounded-[20px]
        border
        border-line
        bg-surface
      "
    >
      {/* ======================================================
          PRODUCT MAIN AREA
      ====================================================== */}

      <div
        className="
          grid
          lg:grid-cols-[34%_66%]
          xl:grid-cols-[32%_68%]
        "
      >
        {/* ==================================================
            PRODUCT IMAGE
        ================================================== */}

        <div className="relative p-3 sm:p-4 lg:p-5">
          <div
            className="
              relative
              overflow-hidden
              rounded-[16px]
              bg-[#eee9e3]
              h-[260px]
              sm:h-[320px]
              lg:h-full
              lg:min-h-[430px]
            "
          >
            <ProductImage
              src={product.imageUrl}
              alt={product.name}
              className="
                h-full
                w-full
                object-contain
                p-6
                sm:p-8
                lg:p-10
                transition-transform
                duration-700
                ease-out
                group-hover:scale-[1.025]
              "
              placeholderSize={65}
            />

            {/* Wishlist */}

            <button
              type="button"
              onClick={toggleWishlist}
              aria-label={
                isWishlisted
                  ? "Remove from wishlist"
                  : "Save to wishlist"
              }
              className="
                absolute
                right-3
                top-3
                sm:right-4
                sm:top-4
                h-10
                w-10
                sm:h-11
                sm:w-11
                rounded-full
                bg-white/95
                backdrop-blur
                border
                border-black/5
                shadow-sm
                flex
                items-center
                justify-center
                transition-transform
                duration-300
                hover:scale-105
              "
            >
              <Heart
                size={17}
                strokeWidth={1.6}
                className={
                  isWishlisted
                    ? "fill-clay text-clay"
                    : "text-ink"
                }
              />
            </button>

            {/* Limited stock */}

            {!isOutOfStock &&
              product.stockQuantity <= 5 && (
                <div
                  className="
                    absolute
                    left-3
                    top-3
                    sm:left-4
                    sm:top-4
                    rounded-full
                    bg-white/90
                    backdrop-blur
                    px-3
                    py-1.5
                    text-[9px]
                    uppercase
                    tracking-[0.12em]
                    text-clay
                  "
                >
                  Limited stock
                </div>
              )}
          </div>
        </div>

        {/* ==================================================
            PRODUCT DETAILS
        ================================================== */}

        <div className="p-5 sm:p-6 lg:p-7 xl:p-8">
          {/* Product Type */}

          <p
            className="
              text-[10px]
              sm:text-[11px]
              uppercase
              tracking-[0.15em]
              text-muted
            "
          >
            Product Type :{" "}
            {product.category.name}
          </p>

          {/* Product Name */}

          <h2
            className="
              mt-2
              font-display
              text-[25px]
              sm:text-[29px]
              lg:text-[32px]
              leading-[1.08]
              tracking-[-0.02em]
              text-ink
            "
          >
            {product.name}
          </h2>

          {/* Active Ingredient */}

          {product.activeIngredient && (
            <p
              className="
                mt-2
                text-[10px]
                sm:text-[11px]
                uppercase
                tracking-[0.13em]
                text-clay
              "
            >
              {product.activeIngredient}

              {product.activePercentage
                ? ` ${product.activePercentage}`
                : ""}
            </p>
          )}

          {/* Price */}

          <p
            className="
              mt-3
              text-[24px]
              sm:text-[26px]
              font-semibold
              tracking-[-0.02em]
              text-ink
            "
          >
            ₹{product.price}
          </p>

          {/* Rating */}

          <div className="mt-2 flex items-center gap-2">
            <span className="text-[14px] tracking-wide">
              {"★".repeat(
                Math.round(
                  product.averageRating ?? 0
                )
              )}
              {"☆".repeat(
                Math.max(
                  0,
                  5 -
                    Math.round(
                      product.averageRating ?? 0
                    )
                )
              )}
            </span>

            <span className="text-[11px] text-muted">
              {(product.averageRating ?? 0).toFixed(
                1
              )}
              {" · "}
              {product.reviewCount ?? 0} review
              {(product.reviewCount ?? 0) !== 1
                ? "s"
                : ""}
            </span>
          </div>

          {/* Stock */}

          <div
            className={`
              mt-3
              w-full
              rounded-full
              px-3
              py-1.5
              text-[11px]
              ${
                isOutOfStock
                  ? "bg-red-50 text-red-700"
                  : "bg-[#e5f5e8] text-[#3c7a46]"
              }
            `}
          >
            {isOutOfStock
              ? "Out of Stock"
              : "In Stock"}
          </div>

          {/* Price info */}

          <p className="mt-2 text-[10px] text-muted">
            Recommended Retail Price incl.
            applicable taxes
          </p>

          {/* ==================================================
              DESCRIPTION
          ================================================== */}

          {product.description && (
            <div className="mt-5">
              <h3 className="text-[14px] font-medium text-ink">
                Description
              </h3>

              <p
                className="
                  mt-2
                  text-[13px]
                  leading-[1.65]
                  text-muted
                  whitespace-pre-line
                "
              >
                {product.description}
              </p>
            </div>
          )}

          {/* ==================================================
              PRODUCT INFORMATION
          ================================================== */}

          <div className="mt-5 border-t border-line">
            <div className="py-4 border-b border-line">
              <h3 className="text-[14px] font-medium text-ink">
                Product Information
              </h3>

              <p
                className="
                  mt-2
                  text-[13px]
                  leading-[1.6]
                  text-muted
                  whitespace-pre-line
                "
              >
                {product.description ??
                  "Detailed product information will be available here."}
              </p>
            </div>

            {/* Ingredients */}

            <div className="py-4 border-b border-line">
              <h3 className="text-[14px] font-medium text-ink">
                Ingredients
              </h3>

              <p
                className="
                  mt-2
                  text-[13px]
                  leading-[1.6]
                  text-muted
                "
              >
                {product.activeIngredient
                  ? `${product.activeIngredient}${
                      product.activePercentage
                        ? ` ${product.activePercentage}`
                        : ""
                    }`
                  : "Please refer to the product packaging for the complete ingredient list."}
              </p>
            </div>

            {/* How To Use */}

            <div className="py-4 border-b border-line">
              <h3 className="text-[14px] font-medium text-ink">
                How To Use
              </h3>

              <p
                className="
                  mt-2
                  text-[13px]
                  leading-[1.6]
                  text-muted
                "
              >
                Follow the usage instructions
                provided on the product
                packaging. Use the product as
                directed and discontinue use if
                irritation occurs.
              </p>
            </div>
          </div>

          {/* ==================================================
              QUANTITY + ACTIONS
          ================================================== */}

          <div
            className="
              mt-5
              flex
              flex-wrap
              items-center
              gap-3
            "
          >
            {/* Quantity */}

            <div
              className="
                h-11
                inline-flex
                items-center
                rounded-full
                border
                border-line
                px-3
                gap-2
              "
            >
              <button
                type="button"
                onClick={decreaseQty}
                disabled={
                  qty <= 1 ||
                  isOutOfStock
                }
                aria-label="Decrease quantity"
                className="
                  h-7
                  w-7
                  flex
                  items-center
                  justify-center
                  text-ink
                  disabled:opacity-30
                "
              >
                <Minus
                  size={14}
                  strokeWidth={1.7}
                />
              </button>

              <span className="w-5 text-center text-[13px]">
                {qty}
              </span>

              <button
                type="button"
                onClick={increaseQty}
                disabled={
                  qty >= maxQty ||
                  isOutOfStock
                }
                aria-label="Increase quantity"
                className="
                  h-7
                  w-7
                  flex
                  items-center
                  justify-center
                  text-ink
                  disabled:opacity-30
                "
              >
                <Plus
                  size={14}
                  strokeWidth={1.7}
                />
              </button>
            </div>

            {/* Add To Bag */}

            <button
              type="button"
              disabled={
                isOutOfStock ||
                addToCart.isPending
              }
              onClick={handleAddToBag}
              className="
                h-11
                flex-1
                min-w-[150px]
                rounded-full
                bg-[#fff4c7]
                text-ink
                px-5
                text-[12px]
                font-medium
                transition-all
                duration-300
                hover:bg-[#f8e8a5]
                hover:-translate-y-0.5
                disabled:opacity-40
                disabled:hover:translate-y-0
                inline-flex
                items-center
                justify-center
                gap-2
              "
            >
              <ShoppingBag
                size={15}
                strokeWidth={1.7}
              />

              {isOutOfStock
                ? "Out of Stock"
                : addToCart.isPending
                ? "Adding..."
                : "Add to Bag"}
            </button>

            {/* Buy Now */}

            <button
              type="button"
              disabled={
                isOutOfStock ||
                addToCart.isPending
              }
              onClick={handleBuyNow}
              className="
                h-11
                rounded-full
                bg-clay
                text-white
                px-6
                text-[12px]
                font-medium
                transition-all
                duration-300
                hover:bg-ink
                hover:-translate-y-0.5
                disabled:opacity-40
                disabled:hover:translate-y-0
              "
            >
              Buy Now
            </button>
          </div>

          {/* Low stock */}

          {!isOutOfStock &&
            product.stockQuantity <= 5 && (
              <p className="mt-2 text-[11px] text-clay">
                Only {product.stockQuantity} left
              </p>
            )}

          {/* Replacement Note */}

          <div
            className="
              mt-5
              border-t
              border-line
              pt-4
            "
          >
            <p
              className="
                text-[11px]
                sm:text-[12px]
                leading-[1.55]
                text-muted
              "
            >
              <span className="font-medium text-ink">
                Note:
              </span>{" "}
              Products are not returnable or
              exchangeable once placed. If an
              item arrives damaged, you can
              request a replacement by
              providing valid photo proof.
            </p>
          </div>
        </div>
      </div>

      {/* ======================================================
          REVIEWS — INSIDE SAME PRODUCT BOX
      ====================================================== */}

      <div
        className="
          border-t
          border-line
          px-5
          sm:px-6
          lg:px-8
          py-5
          sm:py-6
        "
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-[15px] font-medium text-ink">
              Customer Reviews
            </h3>

            <p className="mt-1 text-[11px] text-muted">
              Reviews for {product.name}
            </p>
          </div>

          <div className="text-right">
            <p className="text-[14px]">
              {"★".repeat(
                Math.round(
                  product.averageRating ?? 0
                )
              )}
              {"☆".repeat(
                Math.max(
                  0,
                  5 -
                    Math.round(
                      product.averageRating ?? 0
                    )
                )
              )}
            </p>

            <p className="text-[11px] text-muted">
              {(product.averageRating ?? 0).toFixed(
                1
              )}{" "}
              · {product.reviewCount ?? 0} reviews
            </p>
          </div>
        </div>

        {/* ==================================================
            FIXED REVIEW VIEWPORT

            IMPORTANT:
            This prevents the product card from
            becoming taller when there are many reviews.
        ================================================== */}

        <div
          className="
            mt-4
            max-h-[280px]
            overflow-y-auto
            overscroll-contain
            pr-2
            scrollbar-thin
          "
        >
          <ReviewsSection
            productId={product.id}
            
          />
        </div>
      </div>
    </motion.article>
  );
}