import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";

import {
  useInfiniteProductList,
  type ProductSort,
} from "../hooks/useProducts";

import { useCategories } from "../hooks/useCategories";

import { ProductCard } from "../components/ProductCard";
import { ProductGridSkeleton } from "../components/ProductCardSkeleton";
import { CategoryFilter } from "../components/CategoryFilter";
import { ShopFilters } from "../components/ShopFilters";
import { ErrorState } from "../components/ErrorState";
import { ReviewsSection } from "../components/ReviewsSection";
import { Seo } from "../components/Seo";

const VALID_SORTS: ProductSort[] = [
  "recommended",
  "newest",
  "price_asc",
  "price_desc",
];

export function ShopPage() {
  const [searchParams, setSearchParams] =
    useSearchParams();

  /* =========================================================
     URL FILTERS
  ========================================================= */

  const category =
    searchParams.get("category") ??
    undefined;

  const q =
    searchParams.get("q") ??
    undefined;

  const minPrice =
    searchParams.get("minPrice") ?? "";

  const maxPrice =
    searchParams.get("maxPrice") ?? "";

  const rawSort =
    searchParams.get("sort");

  const sort: ProductSort =
    VALID_SORTS.includes(
      rawSort as ProductSort
    )
      ? (rawSort as ProductSort)
      : "recommended";

  /* =========================================================
     DATA
  ========================================================= */

  const { data: categories } =
    useCategories();

  const {
    data,
    isLoading,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteProductList({
    category,
    q,
    minPrice: minPrice
      ? Number(minPrice)
      : undefined,
    maxPrice: maxPrice
      ? Number(maxPrice)
      : undefined,
    sort,
  });

  /* =========================================================
     ACTIVE CATEGORY
  ========================================================= */

  const activeCategory =
    categories?.find(
      (c) => c.slug === category
    );

  /* =========================================================
     PRODUCTS
  ========================================================= */

  const products =
    data?.pages.flatMap(
      (page) => page.content
    ) ?? [];

  const totalElements =
    data?.pages[0]?.totalElements ?? 0;

  /* =========================================================
     CATEGORY
  ========================================================= */

  const setCategory = (
    slug?: string
  ) => {
    const next =
      new URLSearchParams(searchParams);

    if (slug) {
      next.set("category", slug);
    } else {
      next.delete("category");
    }

    setSearchParams(next);
  };

  /* =========================================================
     SORT
  ========================================================= */

  const setSort = (
    value: ProductSort
  ) => {
    const next =
      new URLSearchParams(searchParams);

    if (value === "recommended") {
      next.delete("sort");
    } else {
      next.set("sort", value);
    }

    setSearchParams(next);
  };

  /* =========================================================
     PRICE
  ========================================================= */

  const applyPrice = (
    min: string,
    max: string
  ) => {
    const next =
      new URLSearchParams(searchParams);

    if (min) {
      next.set("minPrice", min);
    } else {
      next.delete("minPrice");
    }

    if (max) {
      next.set("maxPrice", max);
    } else {
      next.delete("maxPrice");
    }

    setSearchParams(next);
  };

  /* =========================================================
     CLEAR FILTERS
  ========================================================= */

  const clearAll = () => {
    const next =
      new URLSearchParams(searchParams);

    next.delete("minPrice");
    next.delete("maxPrice");
    next.delete("sort");

    setSearchParams(next);
  };

  const activeFilterCount =
    (minPrice || maxPrice ? 1 : 0) +
    (sort !== "recommended" ? 1 : 0);

  return (
    <>
      {/* =====================================================
          SEO
      ===================================================== */}

      <Seo
        title={
          activeCategory
            ? activeCategory.name
            : "Shop all products"
        }
        description={
          activeCategory?.description ??
          "Browse Alodra's full range — facewash, sunscreen, lotion, and moisturizer, each formulated around a single dosed active."
        }
        path={
          category
            ? `/shop?category=${category}`
            : "/shop"
        }
      />

      <main className="bg-bg">

        {/* =====================================================
            HERO
        ===================================================== */}

        <section
          className="
            max-w-7xl
            2xl:max-w-[1600px]
            mx-auto
            px-5
            sm:px-8
            lg:px-12
            pt-12
            sm:pt-16
            lg:pt-20
            pb-8
            sm:pb-10
          "
        >
          <motion.div
            initial={{
              opacity: 0,
              y: 12,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.5,
            }}
            className="max-w-2xl"
          >
            <p
              className="
                text-[10px]
                sm:text-[11px]
                uppercase
                tracking-[0.28em]
                text-clay
                mb-4
              "
            >
              Alodra Collection
            </p>

            <h1
              className="
                font-display
                text-4xl
                sm:text-5xl
                lg:text-6xl
                leading-[0.95]
                tracking-[-0.025em]
              "
            >
              {activeCategory
                ? activeCategory.name
                : "Shop Alodra"}
            </h1>

            <p
              className="
                mt-5
                max-w-xl
                text-[14px]
                sm:text-[15px]
                leading-7
                text-muted
              "
            >
              {activeCategory?.description ??
                "Thoughtfully made skincare essentials designed for simple routines, real skin, and everyday care."}
            </p>
          </motion.div>
        </section>

        {/* =====================================================
            FILTER BAR
        ===================================================== */}

        <section
          className="
            max-w-7xl
            2xl:max-w-[1600px]
            mx-auto
            px-5
            sm:px-8
            lg:px-12
            pb-6
          "
        >
          <div
            className="
              border-y
              border-line
              py-4
              sm:py-5
              flex
              flex-col
              lg:flex-row
              lg:items-center
              lg:justify-between
              gap-5
            "
          >
            {/* CATEGORY */}

            <div
              className="
                min-w-0
                overflow-x-auto
                pb-1
                lg:pb-0
              "
            >
              <CategoryFilter
                categories={
                  categories ?? []
                }
                activeSlug={category}
                onSelect={setCategory}
              />
            </div>

            {/* FILTERS */}

            <div className="shrink-0">
              <ShopFilters
                sort={sort}
                onSortChange={setSort}
                minPrice={minPrice}
                maxPrice={maxPrice}
                onApplyPrice={applyPrice}
                onClearAll={clearAll}
                activeFilterCount={
                  activeFilterCount
                }
              />
            </div>
          </div>

          {/* RESULT COUNT */}

          {!isLoading &&
            !isError &&
            products.length > 0 && (
              <div
                className="
                  flex
                  items-center
                  justify-between
                  pt-5
                "
              >
                <p
                  className="
                    text-[11px]
                    uppercase
                    tracking-[0.16em]
                    text-muted
                  "
                >
                  {activeCategory
                    ? activeCategory.name
                    : "All products"}
                </p>

                <p
                  className="
                    text-[11px]
                    text-muted
                  "
                >
                  {totalElements}{" "}
                  {totalElements === 1
                    ? "product"
                    : "products"}
                </p>
              </div>
            )}
        </section>

        {/* =====================================================
            PRODUCT LIST
        ===================================================== */}

        <section
          className="
            max-w-7xl
            2xl:max-w-[1600px]
            mx-auto
            px-5
            sm:px-8
            lg:px-12
            pb-16
            sm:pb-20
            lg:pb-24
          "
        >
          {/* LOADING */}

          {isLoading && (
            <ProductGridSkeleton />
          )}

          {/* ERROR */}

          {isError && (
            <div className="py-20">
              <ErrorState
                message="We couldn't load products right now."
                onRetry={() => refetch()}
              />
            </div>
          )}

          {/* EMPTY */}

          {!isLoading &&
            !isError &&
            products.length === 0 && (
              <motion.div
                initial={{
                  opacity: 0,
                  y: 10,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                className="
                  min-h-[360px]
                  flex
                  flex-col
                  items-center
                  justify-center
                  text-center
                  border-t
                  border-line
                "
              >
                <p
                  className="
                    font-display
                    text-2xl
                    sm:text-3xl
                  "
                >
                  No products found
                </p>

                <p
                  className="
                    mt-3
                    text-[13px]
                    text-muted
                    max-w-sm
                    leading-6
                  "
                >
                  Try removing a filter or
                  searching for something else.
                </p>

                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="
                      mt-7
                      border
                      border-ink
                      px-6
                      py-3
                      text-[11px]
                      uppercase
                      tracking-[0.16em]
                      transition-all
                      duration-300
                      hover:bg-ink
                      hover:text-white
                    "
                  >
                    Clear filters
                  </button>
                )}
              </motion.div>
            )}

          {/* =====================================================
              PRODUCTS — ONE PER ROW
          ===================================================== */}

          {!isLoading &&
            !isError &&
            products.length > 0 && (
              <>
                <motion.div
  initial="hidden"
  animate="show"
  variants={{
    hidden: {},
    show: {
      transition: {
        staggerChildren: 0.08,
      },
    },
  }}
  className="
    flex
    flex-col
    gap-8
    sm:gap-10
    lg:gap-12
  "
>
  {products.map((product) => (
    <motion.div
      key={product.id}
      variants={{
        hidden: {
          opacity: 0,
          y: 18,
        },
        show: {
          opacity: 1,
          y: 0,
        },
      }}
      transition={{
        duration: 0.45,
        ease: "easeOut",
      }}
      className="w-full"
    >
      <ProductCard
        product={product}
      />
    </motion.div>
  ))}
</motion.div>

                {/* =================================================
                    LOAD MORE
                ================================================= */}

                <div
                  className="
                    flex
                    flex-col
                    items-center
                    mt-16
                    sm:mt-20
                  "
                >
                  <p
                    className="
                      text-[11px]
                      text-muted
                      mb-5
                    "
                  >
                    Showing{" "}
                    <span className="text-ink">
                      {products.length}
                    </span>{" "}
                    of{" "}
                    <span className="text-ink">
                      {totalElements}
                    </span>
                  </p>

                  {hasNextPage && (
                    <button
                      type="button"
                      onClick={() =>
                        fetchNextPage()
                      }
                      disabled={
                        isFetchingNextPage
                      }
                      className="
                        min-w-[170px]
                        border
                        border-ink
                        px-7
                        py-3.5
                        text-[11px]
                        uppercase
                        tracking-[0.18em]
                        transition-all
                        duration-300
                        hover:bg-ink
                        hover:text-white
                        disabled:opacity-40
                        disabled:cursor-not-allowed
                      "
                    >
                      {isFetchingNextPage
                        ? "Loading..."
                        : "Load more"}
                    </button>
                  )}

                  {!hasNextPage &&
                    totalElements > 0 && (
                      <p
                        className="
                          text-[10px]
                          uppercase
                          tracking-[0.18em]
                          text-muted
                        "
                      >
                        You've reached the end
                      </p>
                    )}
                </div>
              </>
            )}
        </section>
      </main>
    </>
  );
}