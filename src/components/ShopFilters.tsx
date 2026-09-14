import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SlidersHorizontal, X } from "lucide-react";
import type { ProductSort } from "../hooks/useProducts";

const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: "recommended", label: "Recommended" },
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

interface ShopFiltersProps {
  sort: ProductSort;
  onSortChange: (sort: ProductSort) => void;
  minPrice: string;
  maxPrice: string;
  onApplyPrice: (min: string, max: string) => void;
  onClearAll: () => void;
  /** Count shown in "Filter (n)" — category selection isn't included here (CategoryFilter
   *  shows its own selected state inline), this is specifically price-range + sort. */
  activeFilterCount: number;
}

/**
 * Desktop: sort <select> and price range inputs render inline, always visible.
 * Mobile: collapsed behind a single "Filter (n)" button that opens a bottom-sheet
 * drawer with the same controls plus explicit Clear/Apply actions — per the master
 * brief, mobile filtering must not force a full page navigation for every change, and
 * must show an active-filter count on the trigger itself.
 */
export function ShopFilters({
  sort,
  onSortChange,
  minPrice,
  maxPrice,
  onApplyPrice,
  onClearAll,
  activeFilterCount,
}: ShopFiltersProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draftMin, setDraftMin] = useState(minPrice);
  const [draftMax, setDraftMax] = useState(maxPrice);
  // Separate draft state for the desktop inputs — applying on every keystroke would
  // fire a request per digit typed. Applied on blur or Enter instead, same as the
  // mobile sheet's explicit "Apply" button achieves for the same reason.
  const [desktopDraftMin, setDesktopDraftMin] = useState(minPrice);
  const [desktopDraftMax, setDesktopDraftMax] = useState(maxPrice);

  const openSheet = () => {
    setDraftMin(minPrice);
    setDraftMax(maxPrice);
    setSheetOpen(true);
  };

  const applyAndClose = () => {
    onApplyPrice(draftMin, draftMax);
    setSheetOpen(false);
  };

  const applyDesktopPrice = () => onApplyPrice(desktopDraftMin, desktopDraftMax);

  // Keep the desktop draft inputs in sync with the URL-driven props — e.g. after
  // "Clear all" resets minPrice/maxPrice externally, or a shared URL is loaded with
  // price params already set.
  useEffect(() => {
    setDesktopDraftMin(minPrice);
    setDesktopDraftMax(maxPrice);
  }, [minPrice, maxPrice]);

  return (
    <>
      {/* Desktop / tablet: inline controls */}
      <div className="hidden md:flex items-center gap-4">
        <select
          value={sort}
          onChange={(e) => onSortChange(e.target.value as ProductSort)}
          className="border border-line bg-surface px-3 py-2 text-[13px]"
          aria-label="Sort products"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <div className="flex items-center gap-2 text-[13px]">
          <input
            type="number"
            min={0}
            placeholder="Min ₹"
            value={desktopDraftMin}
            onChange={(e) => setDesktopDraftMin(e.target.value)}
            onBlur={applyDesktopPrice}
            onKeyDown={(e) => e.key === "Enter" && applyDesktopPrice()}
            className="border border-line bg-surface px-3 py-2 w-24"
            aria-label="Minimum price"
          />
          <span className="text-muted">–</span>
          <input
            type="number"
            min={0}
            placeholder="Max ₹"
            value={desktopDraftMax}
            onChange={(e) => setDesktopDraftMax(e.target.value)}
            onBlur={applyDesktopPrice}
            onKeyDown={(e) => e.key === "Enter" && applyDesktopPrice()}
            className="border border-line bg-surface px-3 py-2 w-24"
            aria-label="Maximum price"
          />
        </div>
        {activeFilterCount > 0 && (
          <button onClick={onClearAll} className="text-[12px] text-muted underline">
            Clear all
          </button>
        )}
      </div>

      {/* Mobile: single trigger + bottom sheet */}
      <div className="md:hidden">
        <button
          type="button"
          onClick={openSheet}
          className="flex items-center gap-1.5 border border-line px-3.5 py-2 text-[12px] uppercase tracking-wide"
        >
          <SlidersHorizontal size={13} />
          Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
        </button>

        <AnimatePresence>
          {sheetOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSheetOpen(false)}
                className="fixed inset-0 bg-black/40 z-40"
              />
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "tween", duration: 0.2 }}
                className="fixed left-0 right-0 bottom-0 bg-surface z-50 rounded-t-2xl max-h-[80vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between px-5 py-4 border-b border-line">
                  <h2 className="font-display text-lg">Filter & Sort</h2>
                  <button onClick={() => setSheetOpen(false)} aria-label="Close">
                    <X size={20} />
                  </button>
                </div>

                <div className="p-5 flex flex-col gap-6">
                  <div>
                    <p className="text-[12px] uppercase tracking-wide text-muted mb-2">Sort by</p>
                    <div className="flex flex-col gap-1">
                      {SORT_OPTIONS.map((o) => (
                        <label key={o.value} className="flex items-center gap-3 py-2 text-[14px]">
                          <input
                            type="radio"
                            name="sort"
                            checked={sort === o.value}
                            onChange={() => onSortChange(o.value)}
                            className="h-4 w-4"
                          />
                          {o.label}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[12px] uppercase tracking-wide text-muted mb-2">Price range</p>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={0}
                        placeholder="Min ₹"
                        value={draftMin}
                        onChange={(e) => setDraftMin(e.target.value)}
                        className="border border-line bg-bg px-3 py-2.5 w-full text-[14px]"
                      />
                      <span className="text-muted">–</span>
                      <input
                        type="number"
                        min={0}
                        placeholder="Max ₹"
                        value={draftMax}
                        onChange={(e) => setDraftMax(e.target.value)}
                        className="border border-line bg-bg px-3 py-2.5 w-full text-[14px]"
                      />
                    </div>
                  </div>
                </div>

                <div className="sticky bottom-0 bg-surface border-t border-line p-5 flex gap-3">
                  <button
                    onClick={() => {
                      setDraftMin("");
                      setDraftMax("");
                      onClearAll();
                      setSheetOpen(false);
                    }}
                    className="flex-1 border border-line py-3 text-[13px] uppercase tracking-wide"
                  >
                    Clear all
                  </button>
                  <button
                    onClick={applyAndClose}
                    className="flex-1 bg-ink text-surface py-3 text-[13px] uppercase tracking-wide hover:bg-moss transition-colors"
                  >
                    Apply
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
