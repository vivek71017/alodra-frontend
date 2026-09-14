import { useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { Heart, Minus, Plus, ShoppingBag } from "lucide-react";

import { useProduct } from "../hooks/useProducts";
import { useAddToCart } from "../hooks/useCart";
import { useUi } from "../store/UiContext";
import { useToast } from "../store/ToastContext";
import {
  useAddToWishlist,
  useIsWishlisted,
  useRemoveFromWishlist,
} from "../hooks/useWishlist";
import { useAuth } from "../hooks/useAuth";

import { ReviewsSection } from "../components/ReviewsSection";
import { Seo } from "../components/Seo";
import { Breadcrumbs } from "../components/Breadcrumbs";
import { ProductImage } from "../components/ProductImage";
import { ErrorState } from "../components/ErrorState";

export function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const {
    data: product,
    isLoading,
    isError,
    error,
    refetch,
  } = useProduct(slug);

  const addToCart = useAddToCart();

  const { openCart } = useUi();
  const { showToast } = useToast();
  const { isAuthenticated } = useAuth();

  const [qty, setQty] = useState(1);

  const isWishlisted = useIsWishlisted(product?.id ?? "");

  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();

  /* ==========================================================
     LOADING
  ========================================================== */

  if (isLoading) {
    return (
      <section className="max-w-6xl 2xl:max-w-[1450px] mx-auto px-5 py-8 sm:py-10">
        <div className="grid lg:grid-cols-[1fr_0.95fr] gap-8 lg:gap-10 animate-pulse">
          <div>
            <div className="h-[360px] sm:h-[430px] lg:h-[500px] bg-surface rounded-[16px] border border-line" />

            <div className="mt-4 flex gap-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="w-[64px] h-[64px] bg-surface rounded-[9px] border border-line"
                />
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4 pt-2">
            <div className="h-3 w-28 bg-surface rounded" />
            <div className="h-9 w-3/4 bg-surface rounded" />
            <div className="h-4 w-28 bg-surface rounded" />
            <div className="h-8 w-24 bg-surface rounded" />
            <div className="h-6 w-full bg-surface rounded-full" />
            <div className="h-4 w-full bg-surface rounded" />
            <div className="h-4 w-4/5 bg-surface rounded" />

            <div className="flex gap-3 mt-3">
              <div className="h-11 w-32 bg-surface rounded-full" />
              <div className="h-11 w-32 bg-surface rounded-full" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* ==========================================================
     ERROR / NOT FOUND
  ========================================================== */

  if (isError) {
    const status = (error as any)?.response?.status;

    if (status === 404) {
      return (
        <div className="max-w-6xl 2xl:max-w-[1400px] mx-auto px-5 py-24 text-center flex flex-col items-center gap-3">
          <p className="text-[15px]">
            We couldn't find that product.
          </p>

          <p className="text-[13px] text-muted">
            It may have been discontinued or the link may be outdated.
          </p>

          <Link
            to="/shop"
            className="
              mt-2
              border border-line
              px-5 py-3
              text-[12px]
              uppercase
              tracking-[0.12em]
              hover:border-ink
              transition-colors
            "
          >
            Back to shop
          </Link>
        </div>
      );
    }

    return (
      <div className="max-w-6xl 2xl:max-w-[1400px] mx-auto px-5 py-24">
        <ErrorState
          message="We couldn't load this product right now."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-6xl 2xl:max-w-[1400px] mx-auto px-5 py-24">
        <ErrorState
          message="We couldn't load this product right now."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  /* ==========================================================
     PRODUCT HELPERS
  ========================================================== */

  const isOutOfStock = product.stockQuantity <= 0;

  const maxQty = Math.max(
    1,
    Math.min(product.stockQuantity, 10)
  );

  const decreaseQty = () => {
    setQty((current) => Math.max(1, current - 1));
  };

  const increaseQty = () => {
    setQty((current) => Math.min(maxQty, current + 1));
  };

  /* ==========================================================
     WISHLIST
  ========================================================== */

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
        onSuccess: () =>
          showToast("Removed from wishlist"),
      });
    } else {
      addToWishlist.mutate(product.id, {
        onSuccess: () =>
          showToast("Saved to wishlist", "success"),
      });
    }
  };

  /* ==========================================================
     ADD TO BAG
  ========================================================== */

  const handleAddToBag = () => {
    if (isOutOfStock || addToCart.isPending) {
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

  /* ==========================================================
     BUY NOW
  ========================================================== */

  const handleBuyNow = () => {
    if (isOutOfStock || addToCart.isPending) {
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

  /* ==========================================================
     SEO
  ========================================================== */

  const productDescription =
    product.description ??
    `${product.name} with ${
      product.activeIngredient ?? "selected active ingredients"
    } ${product.activePercentage ?? ""}`.trim();

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: productDescription,
    image: product.imageUrl ?? undefined,
    sku: product.id,
    category: product.category.name,
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.price,
      availability: isOutOfStock
        ? "https://schema.org/OutOfStock"
        : "https://schema.org/InStock",
    },
  };

  return (
    <>
      <Seo
        title={product.name}
        description={productDescription}
        path={`/product/${product.slug}`}
        image={product.imageUrl ?? undefined}
        jsonLd={productJsonLd}
      />

      <Breadcrumbs
        items={[
          {
            label: "Shop",
            to: "/shop",
          },
          {
            label: product.category.name,
            to: `/shop?category=${product.category.slug}`,
          },
          {
            label: product.name,
          },
        ]}
      />

      {/* ======================================================
          PRODUCT DETAIL
      ====================================================== */}

      <section className="max-w-6xl 2xl:max-w-[1450px] mx-auto px-5 pb-12 sm:pb-14 lg:pb-16">
        <div
          className="
            grid
            lg:grid-cols-[1fr_0.9fr]
            gap-8
            lg:gap-10
            xl:gap-12
            items-start
          "
        >
          {/* ==================================================
              LEFT — PRODUCT IMAGE
          ================================================== */}

          <div className="lg:sticky lg:top-24">
            <div
              className="
                group
                relative
                overflow-hidden
                rounded-[16px]
                bg-[#eee9e3]
                w-full
                h-[360px]
                sm:h-[430px]
                lg:h-[500px]
                xl:h-[520px]
              "
            >
              <ProductImage
                src={product.imageUrl}
                alt={product.name}
                className="
                  h-full
                  w-full
                  object-contain
                  p-5
                  sm:p-6
                  lg:p-8
                  transition-transform
                  duration-700
                  ease-out
                  group-hover:scale-[1.02]
                "
                placeholderSize={70}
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
                  top-3
                  right-3
                  sm:top-4
                  sm:right-4
                  h-10
                  w-10
                  sm:h-11
                  sm:w-11
                  rounded-full
                  bg-white/95
                  backdrop-blur
                  border border-black/5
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

            {/* =================================================
                THUMBNAILS

                Currently only one image is available from the
                product API, so we display the real image once.
            ================================================= */}

            <div className="mt-3 flex gap-3">
              <div
                className="
                  w-[62px]
                  h-[62px]
                  sm:w-[68px]
                  sm:h-[68px]
                  rounded-[9px]
                  overflow-hidden
                  border-2
                  border-clay
                  bg-[#eee9e3]
                "
              >
                <ProductImage
                  src={product.imageUrl}
                  alt={`${product.name} preview`}
                  className="h-full w-full object-cover"
                  placeholderSize={30}
                />
              </div>
            </div>
          </div>

          {/* ==================================================
              RIGHT — PRODUCT DETAILS
          ================================================== */}

          <div className="pt-0 lg:pt-1">
            {/* Product Type */}

            <p
              className="
                text-[11px]
                sm:text-[12px]
                uppercase
                tracking-[0.15em]
                text-muted
                mb-2
              "
            >
              Product Type : {product.category.name}
            </p>

            {/* Product Name */}

            <h1
              className="
                font-display
                text-[28px]
                sm:text-[32px]
                lg:text-[35px]
                leading-[1.08]
                tracking-[-0.02em]
                text-ink
              "
            >
              {product.name}
            </h1>

            {/* Active Ingredient */}

            {product.activeIngredient && (
              <p
                className="
                  mt-2
                  text-[11px]
                  sm:text-[12px]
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
                text-[25px]
                sm:text-[27px]
                font-semibold
                tracking-[-0.02em]
                text-ink
              "
            >
              ₹{product.price}
            </p>

            {/* Stock */}

            <div
              className={`
                mt-2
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

            <p className="mt-2 text-[11px] text-muted">
              Recommended Retail Price incl. applicable
              taxes
            </p>

            {/* Description */}

            {product.description && (
              <p
                className="
                  mt-5
                  text-[14px]
                  leading-[1.55]
                  text-muted
                "
              >
                {product.description}
              </p>
            )}

            {/* =================================================
                QUANTITY + ACTIONS
            ================================================= */}

            <div className="mt-5 flex flex-wrap items-center gap-3">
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
                  disabled={qty <= 1 || isOutOfStock}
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
                    qty >= maxQty || isOutOfStock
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

              {/* Add to Bag */}

              <button
                type="button"
                disabled={
                  isOutOfStock || addToCart.isPending
                }
                onClick={handleAddToBag}
                className="
                  h-11
                  rounded-full
                  bg-[#fff4c7]
                  text-ink
                  px-6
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
                  isOutOfStock || addToCart.isPending
                }
                onClick={handleBuyNow}
                className="
                  h-11
                  rounded-full
                  bg-clay
                  text-white
                  px-7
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

            {/* =================================================
                RETURN / REPLACEMENT NOTE
            ================================================= */}

            <div
              className="
                mt-5
                pb-4
                border-b
                border-line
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
                Products are not returnable or exchangeable
                once placed. If an item arrives damaged, you
                can request a replacement by providing valid
                photo proof.
              </p>
            </div>

            {/* =================================================
                PRODUCT INFORMATION
            ================================================= */}

            <div className="py-4 border-b border-line">
              <h2 className="text-[15px] font-medium text-ink">
                Product Information
              </h2>

              <p
                className="
                  mt-3
                  text-[13px]
                  leading-[1.6]
                  text-muted
                "
              >
                {product.description ??
                  "Detailed product information will be available here."}
              </p>
            </div>

            {/* =================================================
                INGREDIENTS
            ================================================= */}

            <div className="py-4 border-b border-line">
              <h2 className="text-[15px] font-medium text-ink">
                Ingredients
              </h2>

              <p
                className="
                  mt-3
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

            {/* =================================================
                HOW TO USE
            ================================================= */}

            <div className="py-4 border-b border-line">
              <h2 className="text-[15px] font-medium text-ink">
                How To Use
              </h2>

              <p
                className="
                  mt-3
                  text-[13px]
                  leading-[1.6]
                  text-muted
                "
              >
                Follow the usage instructions provided on
                the product packaging. Use the product as
                directed and discontinue use if irritation
                occurs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================
          REVIEWS
      ====================================================== */}

      <ReviewsSection productId={product.id} />
    </>
  );
}