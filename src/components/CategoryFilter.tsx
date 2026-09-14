import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Category } from "../types";

const VISIBLE_COUNT = 6;

interface CategoryFilterProps {
  categories: Category[];
  activeSlug?: string;
  onSelect: (slug?: string) => void;
}

/**
 * Shop page's category filter. Up to VISIBLE_COUNT pills render inline in a
 * horizontally scrollable row (so it never wraps into a tall multi-row block on
 * mobile); anything beyond that count moves into a "More categories" dropdown instead
 * of growing the pill row further, so a catalog with dozens of categories stays just as
 * usable as one with four.
 */
export function CategoryFilter({ categories, activeSlug, onSelect }: CategoryFilterProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setDropdownOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const visible = categories.slice(0, VISIBLE_COUNT);
  const overflow = categories.slice(VISIBLE_COUNT);
  const activeIsInOverflow = overflow.some((c) => c.slug === activeSlug);

  const pillClass = (isActive: boolean) =>
    `shrink-0 px-3.5 py-1.5 text-[12px] uppercase tracking-wide border transition-colors whitespace-nowrap ${
      isActive ? "bg-moss text-white border-moss" : "border-line text-muted hover:border-ink hover:text-ink"
    }`;

  return (
    <div className="flex items-center gap-2 mb-8">
      <div className="flex items-center gap-2 overflow-x-auto pb-1 -mb-1">
        <button onClick={() => onSelect(undefined)} className={pillClass(!activeSlug)}>
          All
        </button>
        {visible.map((c) => (
          <button key={c.id} onClick={() => onSelect(c.slug)} className={pillClass(activeSlug === c.slug)}>
            {c.name}
          </button>
        ))}
      </div>

      {overflow.length > 0 && (
        <div className="relative shrink-0" ref={ref}>
          <button
            type="button"
            onClick={() => setDropdownOpen((o) => !o)}
            aria-expanded={dropdownOpen}
            className={pillClass(activeIsInOverflow)}
            style={{ display: "flex", alignItems: "center", gap: 4 }}
          >
            {activeIsInOverflow ? categories.find((c) => c.slug === activeSlug)?.name : "More"}
            <ChevronDown size={12} className={dropdownOpen ? "rotate-180 transition-transform" : "transition-transform"} />
          </button>
          {dropdownOpen && (
            <div className="absolute right-0 mt-2 min-w-40 max-h-72 overflow-y-auto bg-surface border border-line shadow-lg z-30 py-1">
              {overflow.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    onSelect(c.slug);
                    setDropdownOpen(false);
                  }}
                  className={`block w-full text-left px-4 py-2.5 text-[13px] transition-colors ${
                    activeSlug === c.slug ? "text-moss" : "text-ink hover:bg-bg"
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
