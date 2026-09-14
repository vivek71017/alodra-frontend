import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, Search } from "lucide-react";
import type { Category } from "../types";

/**
 * Header categories are `hidden md:flex` (see CategoryNav) — this is the mobile
 * equivalent so category browsing and search stay reachable at any viewport width, not
 * just hidden below the desktop breakpoint. All categories are listed here (scrollable
 * if there are many), never truncated — the "More" cutoff is a desktop-space concern
 * only.
 */
export function MobileMenu({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
    navigate(`/shop?q=${encodeURIComponent(query)}`);
  };

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        aria-expanded={open}
        className="text-ink"
      >
        <Menu size={22} />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-black/40 z-40"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.2 }}
              className="fixed top-0 right-0 bottom-0 w-[85%] max-w-sm bg-surface z-50 flex flex-col"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-line">
                <span className="font-display text-xl">alodra</span>
                <button type="button" onClick={() => setOpen(false)} aria-label="Close menu">
                  <X size={22} />
                </button>
              </div>

              <form
                onSubmit={submitSearch}
                className="flex items-center gap-2 bg-bg border border-line rounded-full px-3 py-2 mx-5 mt-4"
              >
                <Search size={14} className="text-muted" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search actives, products..."
                  className="bg-transparent outline-none text-[13px] flex-1 placeholder:text-muted"
                />
              </form>

              <nav className="flex flex-col overflow-y-auto mt-4">
                <Link
                  to="/shop"
                  onClick={() => setOpen(false)}
                  className="px-5 py-3.5 text-[13px] uppercase tracking-wide border-t border-line text-ink"
                >
                  Shop all
                </Link>
                {categories.map((c) => (
                  <Link
                    key={c.id}
                    to={`/shop?category=${c.slug}`}
                    onClick={() => setOpen(false)}
                    className="px-5 py-3.5 text-[13px] uppercase tracking-wide border-t border-line text-muted"
                  >
                    {c.name}
                  </Link>
                ))}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
