import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useCategories } from "../hooks/useCategories";

export function CategoryNav() {
  const { data: categories = [], isLoading } = useCategories();

  const [collectionsOpen, setCollectionsOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  /* =========================================================
     CLOSE WHEN CLICKING OUTSIDE
  ========================================================= */
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setCollectionsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  /* =========================================================
     CLOSE WITH ESCAPE
  ========================================================= */
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setCollectionsOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <nav className="hidden md:flex items-center justify-center">
      <div className="flex items-center gap-8 lg:gap-10 text-[13px] tracking-wide">

        {/* =====================================================
            SHOP
        ===================================================== */}
        <Link
          to="/shop"
          className="
            relative
            text-ink
            transition-colors
            duration-200
            hover:text-clay

            after:absolute
            after:left-0
            after:-bottom-1
            after:h-px
            after:w-0
            after:bg-clay
            after:transition-all
            after:duration-300
            hover:after:w-full
          "
        >
          Shop
        </Link>

        {/* =====================================================
            COLLECTIONS
        ===================================================== */}
        <div
          ref={dropdownRef}
          className="relative"
        >
          <button
            type="button"
            onClick={() => {
              setCollectionsOpen((current) => !current);
            }}
            aria-haspopup="menu"
            aria-expanded={collectionsOpen}
            className="
              relative
              flex
              items-center
              gap-1.5
              text-ink
              transition-colors
              duration-200
              hover:text-clay
            "
          >
            <span>Collections</span>

            <ChevronDown
              size={14}
              strokeWidth={1.6}
              className={`
                transition-transform
                duration-300
                ${collectionsOpen ? "rotate-180" : ""}
              `}
            />
          </button>

          {/* ===================================================
              DROPDOWN
          =================================================== */}
          <AnimatePresence>
            {collectionsOpen && (
              <motion.div
                initial={{
                  opacity: 0,
                  y: -8,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                exit={{
                  opacity: 0,
                  y: -8,
                }}
                transition={{
                  duration: 0.18,
                }}
                className="
                  absolute
                  left-1/2
                  top-full
                  z-[100]

                  mt-5
                  w-[240px]
                  -translate-x-1/2

                  overflow-hidden

                  border
                  border-line

                  bg-surface

                  shadow-[0_18px_45px_rgba(35,30,25,0.12)]
                "
              >
                {/* =================================================
                    HEADER
                ================================================= */}
                <div className="px-5 pt-5 pb-4">
                  <p
                    className="
                      text-[9px]
                      uppercase
                      tracking-[0.28em]
                      text-muted
                    "
                  >
                    Collections
                  </p>
                </div>

                <div className="mx-5 border-t border-line" />

                {/* =================================================
                    CATEGORY LIST

                    Maximum height:
                    330px

                    If more categories exist:
                    scrollbar appears automatically.
                ================================================= */}
                <div
                  className="
                    max-h-[330px]
                    overflow-y-auto

                    py-2

                    overscroll-contain

                    [&::-webkit-scrollbar]:w-[5px]
                    [&::-webkit-scrollbar-track]:bg-transparent
                    [&::-webkit-scrollbar-thumb]:bg-[#c8c0b8]
                    [&::-webkit-scrollbar-thumb]:rounded-full
                  "
                  style={{
                    scrollbarWidth: "thin",
                  }}
                >
                  {/* LOADING */}
                  {isLoading && (
                    <div className="px-5 py-4 space-y-3">
                      <div className="h-3.5 w-28 bg-bg animate-pulse" />
                      <div className="h-3.5 w-32 bg-bg animate-pulse" />
                      <div className="h-3.5 w-24 bg-bg animate-pulse" />
                    </div>
                  )}

                  {/* CATEGORIES */}
                  {!isLoading && categories.length > 0 && (
                    <div>
                      {categories.map((category) => (
                        <Link
                          key={category.slug}
                          to={`/shop?category=${encodeURIComponent(
                            category.slug
                          )}`}
                          onClick={() => {
                            setCollectionsOpen(false);
                          }}
                          className="
                            group
                            flex
                            items-center
                            justify-between

                            px-5
                            py-3.5

                            text-[13px]
                            text-ink

                            transition-all
                            duration-200

                            hover:bg-bg
                            hover:text-clay
                          "
                        >
                          <span className="truncate pr-4">
                            {category.name}
                          </span>

                          <ChevronRight
                            size={14}
                            strokeWidth={1.5}
                            className="
                              shrink-0

                              -translate-x-1
                              opacity-0

                              transition-all
                              duration-200

                              group-hover:translate-x-0
                              group-hover:opacity-100
                            "
                          />
                        </Link>
                      ))}
                    </div>
                  )}

                  {/* NO CATEGORIES */}
                  {!isLoading && categories.length === 0 && (
                    <div className="px-5 py-5">
                      <p className="text-[12px] text-muted">
                        No collections available.
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* =====================================================
            NEW ARRIVALS
        ===================================================== */}
        <Link
          to="/shop?sort=newest"
          className="
            relative
            text-ink
            transition-colors
            duration-200
            hover:text-clay

            after:absolute
            after:left-0
            after:-bottom-1
            after:h-px
            after:w-0
            after:bg-clay
            after:transition-all
            after:duration-300
            hover:after:w-full
          "
        >
          New Arrivals
        </Link>

        {/* =====================================================
            ABOUT
        ===================================================== */}
        <Link
          to="/about"
          className="
            relative
            text-ink
            transition-colors
            duration-200
            hover:text-clay

            after:absolute
            after:left-0
            after:-bottom-1
            after:h-px
            after:w-0
            after:bg-clay
            after:transition-all
            after:duration-300
            hover:after:w-full
          "
        >
          About
        </Link>
      </div>
    </nav>
  );
}