import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { CartDrawer } from "./components/CartDrawer";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { HomePage } from "./pages/HomePage";
import { ShopPage } from "./pages/ShopPage";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { CartPage } from "./pages/CartPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { LoginPage } from "./auth/pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { VerifyEmailPage } from "./pages/VerifyEmailPage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";
import { ResetPasswordPage } from "./pages/ResetPasswordPage";
import { MyOrdersPage } from "./pages/MyOrdersPage";
import { OrderDetailPage } from "./pages/OrderDetailPage";
import { WishlistPage } from "./pages/WishlistPage";
import { AccountLayout } from "./pages/account/AccountLayout";
import { ProfilePage } from "./pages/account/ProfilePage";
import { AddressesPage } from "./pages/account/AddressesPage";
import { AdminRoute } from "./components/AdminRoute";
import { AdminLayout } from "./pages/admin/AdminLayout";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminProductsPage } from "./pages/admin/AdminProductsPage";
import { AdminCategoriesPage } from "./pages/admin/AdminCategoriesPage";
import { AdminOrdersPage } from "./pages/admin/AdminOrdersPage";
import { AdminOrderDetailPage } from "./pages/admin/AdminOrderDetailPage";
import { AdminPaymentsPage } from "./pages/admin/AdminPaymentsPage";
import { AdminPaymentDetailPage } from "./pages/admin/AdminPaymentDetailPage";
import { AdminInventoryPage } from "./pages/admin/AdminInventoryPage";
import { AdminInventoryDetailPage } from "./pages/admin/AdminInventoryDetailPage";
import { AdminCouponsPage } from "./pages/admin/AdminCouponsPage";
import { AdminCustomersPage } from "./pages/admin/AdminCustomersPage";
import { AdminCustomerDetailPage } from "./pages/admin/AdminCustomerDetailPage";
import { AdminBannersPage } from "./pages/admin/AdminBannersPage";
import { AdminAuditLogsPage } from "./pages/admin/AdminAuditLogsPage";
import { AdminSettingsPage } from "./pages/admin/AdminSettingsPage";
import { TrackOrderPage } from "./pages/TrackOrderPage";
import { AboutPage } from "./pages/static/AboutPage";
import { ContactPage } from "./pages/static/ContactPage";
import { PrivacyPolicyPage } from "./pages/static/PrivacyPolicyPage";
import { TermsPage } from "./pages/static/TermsPage";
import { RefundPolicyPage } from "./pages/static/RefundPolicyPage";
import { ShippingPolicyPage } from "./pages/static/ShippingPolicyPage";
import { FaqPage } from "./pages/static/FaqPage";
import { BlogPage } from "./pages/static/BlogPage";
import { useAuthBootstrap } from "./hooks/useAuth";
import { PricingPaymentPage } from "./pages/static/PricingPaymentPage";
import { CancellationReplacementPage } from "./pages/static/CancellationReplacementPage";


function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
      {children}
    </motion.div>
  );
}

export default function App() {
  // Silently tries to restore a session from the refresh cookie before rendering routes
  // that care about auth state (ProtectedRoute reads the same status to avoid a flash).
  useAuthBootstrap();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col">
      <Header />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<PageTransition><HomePage /></PageTransition>} />
            <Route path="/shop" element={<PageTransition><ShopPage /></PageTransition>} />
            <Route path="/product/:slug" element={<PageTransition><ProductDetailPage /></PageTransition>} />
            <Route path="/cart" element={<PageTransition><CartPage /></PageTransition>} />
            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <PageTransition><CheckoutPage /></PageTransition>
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<PageTransition><LoginPage /></PageTransition>} />
            <Route path="/register" element={<PageTransition><RegisterPage /></PageTransition>} />
            <Route path="/verify-email" element={<PageTransition><VerifyEmailPage /></PageTransition>} />
            <Route path="/forgot-password" element={<PageTransition><ForgotPasswordPage /></PageTransition>} />
            <Route path="/reset-password" element={<PageTransition><ResetPasswordPage /></PageTransition>} />
            <Route
              path="/account"
              element={
                <ProtectedRoute>
                  <AccountLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<PageTransition><ProfilePage /></PageTransition>} />
              <Route path="orders" element={<PageTransition><MyOrdersPage /></PageTransition>} />
              <Route path="orders/:id" element={<PageTransition><OrderDetailPage /></PageTransition>} />
              <Route path="addresses" element={<PageTransition><AddressesPage /></PageTransition>} />
              <Route path="wishlist" element={<PageTransition><WishlistPage /></PageTransition>} />
            </Route>
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminLayout />
                </AdminRoute>
              }
            >
              <Route index element={<PageTransition><AdminDashboardPage /></PageTransition>} />
              <Route path="products" element={<PageTransition><AdminProductsPage /></PageTransition>} />
              <Route path="categories" element={<PageTransition><AdminCategoriesPage /></PageTransition>} />
              <Route path="orders" element={<PageTransition><AdminOrdersPage /></PageTransition>} />
              <Route path="orders/:id" element={<PageTransition><AdminOrderDetailPage /></PageTransition>} />
              <Route path="payments" element={<PageTransition><AdminPaymentsPage /></PageTransition>} />
              <Route path="payments/:id" element={<PageTransition><AdminPaymentDetailPage /></PageTransition>} />
              <Route path="inventory" element={<PageTransition><AdminInventoryPage /></PageTransition>} />
              <Route path="inventory/:productId" element={<PageTransition><AdminInventoryDetailPage /></PageTransition>} />
              <Route path="coupons" element={<PageTransition><AdminCouponsPage /></PageTransition>} />
              <Route path="customers" element={<PageTransition><AdminCustomersPage /></PageTransition>} />
              <Route path="customers/:id" element={<PageTransition><AdminCustomerDetailPage /></PageTransition>} />
              <Route path="banners" element={<PageTransition><AdminBannersPage /></PageTransition>} />
              <Route path="audit-logs" element={<PageTransition><AdminAuditLogsPage /></PageTransition>} />
              <Route path="settings" element={<PageTransition><AdminSettingsPage /></PageTransition>} />
            </Route>
            <Route path="/track-order" element={<PageTransition><TrackOrderPage /></PageTransition>} />
            <Route path="/about" element={<PageTransition><AboutPage /></PageTransition>} />
            <Route path="/contact" element={<PageTransition><ContactPage /></PageTransition>} />
            <Route path="/pricing-payment" element={<PageTransition><PricingPaymentPage /></PageTransition>}/>
            <Route path="/privacy-policy" element={<PageTransition><PrivacyPolicyPage /></PageTransition>} />
            <Route path="/terms" element={<PageTransition><TermsPage /></PageTransition>} />
            <Route path="/refund-policy" element={<PageTransition><RefundPolicyPage /></PageTransition>} />
            <Route
  path="/terms-and-conditions"
  element={
    <PageTransition>
      <TermsPage />
    </PageTransition>
  }
/>
            <Route path="/shipping-policy" element={<PageTransition><ShippingPolicyPage /></PageTransition>} />
            <Route path="/cancellation-replacement" element={<PageTransition><CancellationReplacementPage /></PageTransition>}
/>
            <Route path="/faq" element={<PageTransition><FaqPage /></PageTransition>} />
            <Route path="/blog" element={<PageTransition><BlogPage /></PageTransition>} />
          </Routes>
        </AnimatePresence>
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
