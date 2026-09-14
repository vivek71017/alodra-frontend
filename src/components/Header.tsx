import { Link, useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ShoppingBag,
  Search,
  User,
  LogOut,
  Package,
  ShieldCheck,
  Heart,
  MapPin,
  Sun,
  Moon,
  
} from "lucide-react";

import { useCart } from "../hooks/useCart";
import { useAuth } from "../hooks/useAuth";
import { usePublicSettings } from "../hooks/usePublicSettings";
import { useUi } from "../store/UiContext";
import { useTheme } from "../store/ThemeContext";


import { CategoryNav } from "./CategoryNav";
import { MobileMenu } from "./MobileMenu";



/* =========================================================
   ACCOUNT MENU
========================================================= */

function AccountMenu() {
  const {
    isAuthenticated,
    role,
    logout,
  } = useAuth();

  const navigate = useNavigate();

  const [open, setOpen] = useState(false);

  const ref = useRef<HTMLDivElement>(null);

  /* -------------------------------------------------------
     Close when clicking outside
  ------------------------------------------------------- */

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (
        ref.current &&
        !ref.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      onClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        onClickOutside
      );
    };
  }, []);

  /* -------------------------------------------------------
     Not logged in
  ------------------------------------------------------- */

  if (!isAuthenticated) {
    return (
      <Link
        to="/login"
        aria-label="Log in"
        className="text-ink hover:text-clay transition-colors"
      >
        <User size={20} />
      </Link>
    );
  }

  /* -------------------------------------------------------
     Logout
  ------------------------------------------------------- */

  const handleLogout = async () => {
    setOpen(false);

    await logout();

    navigate("/");
  };

  return (
    <div
      className="relative"
      ref={ref}
    >
      <button
        type="button"
        onClick={() => {
          setOpen((current) => !current);
        }}
        aria-label="Account menu"
        aria-expanded={open}
        className="text-ink hover:text-clay transition-colors"
      >
        <User size={20} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{
              opacity: 0,
              y: -6,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              y: -6,
            }}
            transition={{
              duration: 0.15,
            }}
            className="
              absolute
              right-0
              mt-3
              w-48
              bg-surface
              border
              border-line
              shadow-lg
              z-40
            "
          >
            <Link
              to="/account"
              onClick={() => setOpen(false)}
              className="
                flex
                items-center
                gap-2
                px-4
                py-3
                text-[13px]
                hover:bg-bg
                transition-colors
              "
            >
              <User size={14} />
              Profile
            </Link>

            <Link
              to="/account/orders"
              onClick={() => setOpen(false)}
              className="
                flex
                items-center
                gap-2
                px-4
                py-3
                text-[13px]
                hover:bg-bg
                transition-colors
                border-t
                border-line
              "
            >
              <Package size={14} />
              My Orders
            </Link>

            <Link
              to="/account/addresses"
              onClick={() => setOpen(false)}
              className="
                flex
                items-center
                gap-2
                px-4
                py-3
                text-[13px]
                hover:bg-bg
                transition-colors
                border-t
                border-line
              "
            >
              <MapPin size={14} />
              Addresses
            </Link>

            <Link
              to="/account/wishlist"
              onClick={() => setOpen(false)}
              className="
                flex
                items-center
                gap-2
                px-4
                py-3
                text-[13px]
                hover:bg-bg
                transition-colors
                border-t
                border-line
              "
            >
              <Heart size={14} />
              Wishlist
            </Link>

            {role === "ADMIN" && (
              <Link
                to="/admin"
                onClick={() => setOpen(false)}
                className="
                  flex
                  items-center
                  gap-2
                  px-4
                  py-3
                  text-[13px]
                  hover:bg-bg
                  transition-colors
                  border-t
                  border-line
                "
              >
                <ShieldCheck size={14} />
                Admin Dashboard
              </Link>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="
                w-full
                flex
                items-center
                gap-2
                px-4
                py-3
                text-[13px]
                hover:bg-bg
                transition-colors
                text-left
                border-t
                border-line
              "
            >
              <LogOut size={14} />
              Log Out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* =========================================================
   HEADER
========================================================= */

export function Header() {
  const { data: cart } = useCart();

  const { data: settings } =
    usePublicSettings();

  const brandName =
    settings?.brandName || "ALODRA";

  const { openCart } = useUi();

  const { theme, toggleTheme } = useTheme();

  const navigate = useNavigate();

  const [query, setQuery] = useState("");

  const cartCount =
    cart?.totalItems ?? 0;

  /* -------------------------------------------------------
     Search
  ------------------------------------------------------- */

  const submitSearch = (
    event: React.FormEvent
  ) => {
    event.preventDefault();

    const trimmedQuery =
      query.trim();

    if (!trimmedQuery) {
      navigate("/shop");
      return;
    }

    navigate(
      `/shop?q=${encodeURIComponent(
        trimmedQuery
      )}`
    );
  };

  return (
    <header
      className="
        z-30
  bg-bg/90
  backdrop-blur
  border-b
  border-line
      "
    >
      <div
        className="
          max-w-7xl
          2xl:max-w-[1600px]
          mx-auto
          px-6
          py-4
          grid
          grid-cols-[1fr_auto_1fr]
          items-center
        "
      >

        {/* ===================================================
            BRAND
        =================================================== */}

        <div className="justify-self-start">
          <Link
            to="/"
            className="
              font-display
              text-[2rem]
              tracking-[0.28em]
              uppercase
              leading-none
            "
          >
            {brandName}
          </Link>

          <p
            className="
              text-[10px]
              tracking-[0.3em]
              uppercase
              text-muted
              mt-1
            "
          >
            Care for a brighter you
          </p>
        </div>

        {/* ===================================================
            CATEGORY NAVIGATION

            Collections dropdown lives inside CategoryNav.
        =================================================== */}

        <CategoryNav />

        {/* ===================================================
            ACTIONS
        =================================================== */}

        <div
          className="
            justify-self-end
            flex
            items-center
            gap-4
          "
        >

          {/* Search */}

          <form
            onSubmit={submitSearch}
            className="
              hidden
              sm:flex
              items-center
              gap-2
            "
          >
            <button
              type="submit"
              aria-label="Search"
            >
              <Search
                size={18}
                className="text-ink"
              />
            </button>

            <input
              value={query}
              onChange={(event) =>
                setQuery(event.target.value)
              }
              placeholder="Search..."
              className="
                bg-transparent
                outline-none
                text-sm
                w-28
                placeholder:text-muted
              "
            />
          </form>




          {/* Theme */}

<button
  type="button"
  onClick={toggleTheme}
  aria-label={
    theme === "dark"
      ? "Switch to light mode"
      : "Switch to dark mode"
  }
  title={
    theme === "dark"
      ? "Light mode"
      : "Dark mode"
  }
  className="
    inline-flex
    h-10
    w-10
    items-center
    justify-center
    rounded-full
    border
    border-line
    bg-surface
    text-ink
    transition-colors
    hover:bg-bg
  "
>
  {theme === "dark" ? (
    <Sun size={18} strokeWidth={1.8} />
  ) : (
    <Moon size={18} strokeWidth={1.8} />
  )}
</button>


          {/* Account */}

          <AccountMenu />

          

          {/* Cart */}

          <motion.button
            type="button"
            whileTap={{
              scale: 0.9,
            }}
            onClick={openCart}
            className="relative"
            aria-label="Open Bag"
          >
            <ShoppingBag size={20} />

            <AnimatePresence>
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{
                    scale: 0,
                  }}
                  animate={{
                    scale: 1,
                  }}
                  exit={{
                    scale: 0,
                  }}
                  className="
                    absolute
                    -top-2
                    -right-2
                    h-4
                    w-4
                    rounded-full
                    bg-clay
                    text-[10px]
                    text-white
                    flex
                    items-center
                    justify-center
                    font-mono
                  "
                >
                  {cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Mobile menu */}

          <MobileMenu categories={[]} />

        </div>
      </div>
    </header>
  );
}