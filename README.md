# Alodra Frontend

React 19 · Vite · TypeScript · Tailwind · React Router · React Query · Redux Toolkit ·
Axios · Framer Motion — wired to the `alodra-backend` API: products, cart, auth (with
OTP + wishlist), orders, payments (Razorpay), and an admin dashboard.

**Payments: Razorpay only.** Stripe existed earlier in this project and was removed by
business decision (single gateway, simpler to operate).

## Setup
```bash
npm install
cp .env.example .env     # point VITE_API_URL at your running backend
npm run dev
```
No payment key belongs in this file — the frontend never holds a Razorpay secret; it gets
a per-order `razorpayKeyId` (public, safe to expose) back from the backend at checkout time.

Requires the backend running (see `alodra-backend/README.md`) — this app has no data of
its own; every product, cart, order, and wishlist entry comes from that API.

## How auth works here
- **Registration requires OTP verification**: `/register` creates the account but does
  not log the user in — it redirects to `/verify-email`, where a 6-digit code (emailed by
  the backend, or check its logs if SMTP isn't configured) activates the account and logs
  them in. `useAuth().resendOtp(email)` covers the "didn't get a code" case.
- Access token lives only in Redux (memory) — never localStorage — so it disappears on
  a hard refresh by design. `useAuthBootstrap` (called once in `App.tsx`) silently calls
  `/auth/refresh` on load; if the httpOnly refresh cookie is still valid, the session comes
  back without asking the user to log in again.
- Axios has a response interceptor that catches a single 401, refreshes once, and retries
  the original request — see `src/lib/api.ts`.
- Guests get a random id in `localStorage` (`src/lib/guestSession.ts`) sent as
  `X-Guest-Session-Id` so an anonymous cart survives a page reload; it's dropped once
  they're logged in.
- The account icon in the header is a real dropdown once logged in: Profile, My Orders,
  Addresses, Wishlist, an Admin Dashboard link (only rendered for `role === "ADMIN"`), and
  Log Out.

## Checkout flow (2 steps)
1. **Address + coupon** — `/checkout` is a protected route; guests are redirected to
   `/login` first. An optional coupon field previews the discount before you commit.
   Submitting calls `POST /orders/checkout`, which creates the order, re-validates stock,
   deducts it, applies flat-rate shipping (free above ₹499 — see `OrderSummary`), and
   clears the cart. A persistent order-summary sidebar (items, subtotal, discount,
   shipping, total) stays visible through both steps.
2. **Payment** — a single "Pay with Razorpay" button dynamically loads `checkout.js`
   (`src/lib/razorpay.ts`, no npm package — that's how Razorpay's own integration works)
   and opens their widget.
   - **This does not mark the order paid from the browser.** Razorpay confirms via a
     server-to-server webhook the backend verifies by signature (see `PaymentService`).
     The order detail page polls every 3s while status is `PENDING_PAYMENT` so it reflects
     that update as soon as it lands, without the user refreshing.

## Wishlist
Heart icon on product cards and the product detail page (`useIsWishlisted`,
`useAddToWishlist`, `useRemoveFromWishlist` in `src/hooks/useWishlist.ts`). Requires login —
clicking it as a guest shows a toast prompting that, rather than failing silently or
redirecting unexpectedly.

## Admin dashboard (`/admin`, role-gated)
- `/admin` — snapshot stats (orders, revenue, low-stock signal) from the most recently
  loaded page of data. Note: not a true site-wide aggregate — see the note on that page.
- `/admin/products` — table of all products (active *and* deactivated, via
  `/api/v1/products/admin/all`), create/edit modal, and a one-click activate/deactivate
  toggle.
- `/admin/orders` — all orders, filterable by status, with an inline status-change select.
- Guarded by `AdminRoute` (checks `role === "ADMIN"`, not just "logged in") — a non-admin
  hitting `/admin` is redirected home rather than shown a "not authorized" page, so the
  section's existence isn't confirmed to people who shouldn't see it.

## UX details worth knowing about
- **Toasts** (`src/store/ToastContext.tsx`) replace silent failures — add-to-cart,
  wishlist, and admin actions all surface success/error feedback, including stock errors
  that previously failed with no visible feedback at all.
- **Skeleton loading** on the shop grid instead of a bare "Loading..." string.
- **Page transitions** and a **staggered product grid** via Framer Motion.
- **Dark/light mode** (`src/store/ThemeContext.tsx`) — toggle in the header, persisted to
  `localStorage`, respects the OS preference on first visit. Implemented via CSS variables
  (`src/index.css` + `tailwind.config.js`) rather than `dark:` classes sprinkled through
  every component, so the whole app themes correctly with zero per-component changes — the
  tradeoff is that hand-drawn decorative SVGs (the bottle illustrations) use hardcoded hex
  fills and stay static across themes rather than inverting, which is an intentional,
  common choice for brand illustrations, not an oversight.

## What's still not wired
- Checkout payment E2E coverage (needs a real Razorpay test-mode key)
- Admin pages (categories/banners/customers/settings) have no automated test coverage yet
- Tax/shipping settings are stored and editable but not read by checkout/shipping logic
- A true site-wide admin CMS for a 5th+ category beyond what the Categories admin page covers is there — but blog content, live chat, and analytics (GA/GSC/Pixel) integration are not

## Testing
```bash
npm test              # Vitest — unit/component tests, runs once
npm run test:watch    # same, in watch mode
npm run test:e2e      # Playwright — needs the backend running separately
```
- **Unit/component** (`src/**/*.test.ts(x)`, Vitest + React Testing Library): pure logic
  (`jwtDecode`), presentational components (`StarRating`), stateful components with mocked
  data hooks (`ProductCard`), and self-contained contexts (`ToastContext`). Every test file
  imports `renderWithProviders` from `src/test/test-utils.tsx` rather than raw RTL
  `render` — that helper wraps components with the same Redux/React-Query/Router/Toast/
  Helmet providers the real app uses, so a component tested in isolation still behaves
  like it does in the app.
- **E2E** (`e2e/*.spec.ts`, Playwright): `browsing.spec.ts` and `cart.spec.ts` run against
  a live backend (start it first). `auth-flow.spec.ts` mocks the auth endpoints instead,
  because a browser can't read the OTP email/log a real registration would produce — the
  *real* register→OTP→login path against a live database is covered on the backend side
  by `FullUserJourneyIntegrationTest.java` instead, which can capture the real OTP.
- **Not yet covered**: checkout payment (would need a real Razorpay test-mode key
  and their own iframe/redirect handling — meaningfully more setup than the rest of this
  suite), admin pages, most of the account section beyond what's implied by the cart test.

## Known limitation worth flagging
There's no build-time check I can run in this handoff (no network in the sandbox that
produced this code) — install and `npm run dev` locally to confirm before deploying, and
`npm run build` before shipping, since that's the step that actually type-checks everything.
Treat `npm test` passing as new information too, not a formality — it's never been run.
