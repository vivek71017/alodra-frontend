import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { Address, OrderItem, OrderResponse, OrderStatus, Page, Product, Review } from "../types";

// --- stats (admin) ---

export interface AdminStats {
  totalOrders: number;
  pendingPayment: number;
  totalRevenue: number;
  totalProducts: number;
}

export function useAdminStats() {
  return useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const { data } = await api.get<AdminStats>("/api/v1/admin/stats");
      return data;
    },
  });
}

// --- dashboard (admin) ---
//
// Supersedes the 4-card useAdminStats() above for the dashboard page itself —
// useAdminStats is left in place only for whatever else might still call it.
// Every number here comes straight from the backend's aggregation (DashboardService);
// nothing is computed or re-derived in React — see that class's javadoc for the
// authoritative revenue/order definitions these fields follow.

export type DashboardRange = "TODAY" | "LAST_7_DAYS" | "LAST_30_DAYS" | "THIS_MONTH" | "CUSTOM";

export interface DashboardOverview {
  grossRevenue: number;
  netRevenue: number;
  totalOrders: number;
  paidOrders: number;
  pendingPaymentOrders: number;
  averageOrderValue: number;
  totalCustomers: number;
  newCustomers: number;
  refundedAmount: number;
  refundCount: number;
}

export interface DashboardRevenuePoint {
  bucketStart: string;
  revenue: number;
}

export interface DashboardOrderPoint {
  bucketStart: string;
  orders: number;
}

export interface DashboardStatusCount {
  status: OrderStatus;
  count: number;
}

/** Historical snapshot data (order-item name/price at time of sale), not current
 *  product pricing — see OrderRepository#productSalesInRange on the backend. */
export interface DashboardTopProduct {
  productId: string;
  productName: string;
  quantitySold: number;
  revenue: number;
}

/** Reflects each product's CURRENT category assignment, not the category at the time
 *  of sale — order items have no historical category snapshot. If a product has since
 *  been moved to a different category, past sales follow the move. */
export interface DashboardTopCategory {
  categoryId: string;
  categoryName: string;
  quantitySold: number;
  revenue: number;
}

export interface DashboardCustomerMetrics {
  totalCustomers: number;
  newCustomers: number;
  enabledCustomers: number;
  disabledCustomers: number;
}

/** refundCount/requestedCount/etc. are refund ATTEMPTS created in the range, not
 *  orders — an order can have more than one Refund row (a failed attempt followed by
 *  a retry). refundRatePercent is null when there were no paid orders in the range to
 *  divide by. */
export interface DashboardRefundMetrics {
  refundCount: number;
  requestedCount: number;
  processingCount: number;
  succeededCount: number;
  failedCount: number;
  refundedAmount: number;
  refundRatePercent: number | null;
}

export interface DashboardRecentOrder {
  orderId: string;
  customerEmail: string | null;
  customerPhone: string | null;
  total: number;
  status: OrderStatus;
  createdAt: string;
}

/** No configurable low-stock threshold exists anywhere in the schema — this is a
 *  fixed-heuristic indicator, not inventory management. */
export interface DashboardLowStockProduct {
  productId: string;
  name: string;
  stockQuantity: number;
}

export interface DashboardResponse {
  range: DashboardRange;
  from: string;
  to: string;
  overview: DashboardOverview;
  revenueSeries: DashboardRevenuePoint[];
  orderSeries: DashboardOrderPoint[];
  orderStatusBreakdown: DashboardStatusCount[];
  topProducts: DashboardTopProduct[];
  topCategories: DashboardTopCategory[];
  customerMetrics: DashboardCustomerMetrics;
  refundMetrics: DashboardRefundMetrics;
  recentOrders: DashboardRecentOrder[];
  lowStockProducts: DashboardLowStockProduct[];
}

/** `from`/`to` are only sent (and only required by the backend) when range is
 *  "CUSTOM" — see DashboardController/DashboardService#resolveRange. */
export function useDashboard(range: DashboardRange, from?: string, to?: string) {
  return useQuery({
    queryKey: ["admin-dashboard", range, from, to],
    queryFn: async () => {
      const { data } = await api.get<DashboardResponse>("/api/v1/admin/dashboard", {
        params: { range, from, to },
      });
      return data;
    },
    enabled: range !== "CUSTOM" || (!!from && !!to),
  });
}

// --- customers (admin) ---

export interface Customer {
  id: string;
  email: string | null;
  phone: string | null;
  enabled: boolean;
  emailVerified: boolean;
  createdAt: string;
}

export interface CustomerActivity {
  registeredAt: string;
  emailVerified: boolean;
  accountEnabled: boolean;
  failedLoginAttempts: number;
  currentlyLocked: boolean;
  lockedUntil: string | null;
}

export interface CustomerDetail {
  overview: Customer;
  orders: OrderResponse[];
  addresses: Address[];
  wishlist: { products: Product[] };
  reviews: Review[];
  activity: CustomerActivity;
}

export interface CustomerFilters {
  q?: string;
  enabled?: boolean;
  emailVerified?: boolean;
}

export function useAdminCustomers(filters: CustomerFilters, page = 0) {
  return useQuery({
    queryKey: ["admin-customers", filters, page],
    queryFn: async () => {
      const { data } = await api.get<Page<Customer>>("/api/v1/admin/customers", {
        params: { ...filters, page, size: 20 },
      });
      return data;
    },
  });
}

export function useAdminCustomerDetail(id: string | undefined) {
  return useQuery({
    queryKey: ["admin-customer-detail", id],
    queryFn: async () => {
      const { data } = await api.get<CustomerDetail>(`/api/v1/admin/customers/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useSetCustomerEnabled() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, enabled }: { id: string; enabled: boolean }) => {
      const { data } = await api.patch<Customer>(`/api/v1/admin/customers/${id}/enabled`, null, { params: { enabled } });
      return data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin-customers"] });
      queryClient.invalidateQueries({ queryKey: ["admin-customer-detail", variables.id] });
    },
  });
}

export function useForceLogoutCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post<{ sessionsRevoked: number; message: string }>(
        `/api/v1/admin/customers/${id}/force-logout`
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-audit-logs"] });
    },
  });
}

export function useTriggerCustomerPasswordReset() {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.post<{ message: string }>(`/api/v1/admin/customers/${id}/password-reset`);
      return data;
    },
  });
}

// --- banners (admin) ---

export interface Banner {
  id: string;
  title: string;
  subtitle: string | null;
  // Nullable since V23__banner_image_nullable.sql — a banner can exist before its image
  // is uploaded (create-then-upload, matching Product#imageUrl).
  imageUrl: string | null;
  linkUrl: string | null;
  displayOrder: number;
  active: boolean;
}

export type BannerInput = Omit<Banner, "id">;

export function useAdminBanners(page = 0) {
  return useQuery({
    queryKey: ["admin-banners", page],
    queryFn: async () => {
      const { data } = await api.get<Page<Banner>>("/api/v1/admin/banners", { params: { page, size: 20 } });
      return data;
    },
  });
}

export function useCreateBanner() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: BannerInput) => {
      const { data } = await api.post<Banner>("/api/v1/admin/banners", input);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
      queryClient.invalidateQueries({ queryKey: ["banners"] });
    },
  });
}

export function useUpdateBanner() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: BannerInput }) => {
      const { data } = await api.put<Banner>(`/api/v1/admin/banners/${id}`, input);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
      queryClient.invalidateQueries({ queryKey: ["banners"] });
    },
  });
}

export function useUploadBannerImage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, file }: { id: string; file: File }) => {
      const formData = new FormData();
      formData.append("file", file);
      const { data } = await api.post<Banner>(`/api/v1/admin/banners/${id}/image`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
      queryClient.invalidateQueries({ queryKey: ["banners"] });
    },
  });
}

export function useDeleteBanner() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/v1/admin/banners/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-banners"] });
      queryClient.invalidateQueries({ queryKey: ["banners"] });
    },
  });
}

// --- settings (admin) ---

export function useAdminSettings(
  category: "brand" | "contact" | "homepage" | "tax" | "shipping" | "payment" | "inventory" | "auth"
) {
  return useQuery({
    queryKey: ["admin-settings", category],
    queryFn: async () => {
      const { data } = await api.get<Record<string, string>>(`/api/v1/admin/settings/${category}`);
      return data;
    },
  });
}

export function useSetSetting() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ key, value }: { key: string; value: string }) => {
      await api.put(`/api/v1/admin/settings/${key}`, { value });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-settings"] });
      // Phase 7: inventory.low_stock_threshold is the one setting whose value other
      // pages already have cached derived data for (Inventory's status column, the
      // dashboard's low-stock panel) — invalidate those too so a threshold change is
      // reflected immediately rather than waiting for their own natural refetch. Safe
      // to do unconditionally for every setting change (tax/shipping/payment included)
      // since an extra refetch of unrelated, already-fresh data is harmless.
      queryClient.invalidateQueries({ queryKey: ["admin-inventory"] });
      queryClient.invalidateQueries({ queryKey: ["admin-inventory-detail"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
      // Phase 8: same reasoning for the auth.*_enabled keys — LoginPage's cached
      // useAuthMethods() result should reflect a just-changed toggle immediately.
      queryClient.invalidateQueries({ queryKey: ["auth-methods"] });
      // Phase 11: brand/contact/homepage/shipping.free_above changes must reach
      // Header/Footer/HomePage immediately too — same "harmless extra refetch"
      // reasoning as above, unconditional rather than trying to detect which
      // category the just-saved key belongs to.
      queryClient.invalidateQueries({ queryKey: ["settings", "public"] });
    },
  });
}

// --- orders (admin) ---

export interface AdminOrderListItem {
  id: string;
  userId: string;
  customerEmail: string | null;
  customerPhone: string | null;
  status: OrderStatus;
  itemCount: number;
  total: number;
  createdAt: string;
  updatedAt: string;
}

export interface ShippingAddressView {
  recipientName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface AdminOrderDetail {
  id: string;
  userId: string;
  customerEmail: string | null;
  customerPhone: string | null;
  status: OrderStatus;
  subtotal: number;
  couponCode: string | null;
  discountAmount: number;
  shippingFee: number;
  total: number;
  items: OrderItem[];
  shippingAddress: ShippingAddressView;
  razorpayOrderId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminOrderFilters {
  q?: string;
  status?: OrderStatus;
  from?: string;
  to?: string;
}

export function useAdminOrders(filters: AdminOrderFilters, page = 0) {
  return useQuery({
    queryKey: ["admin-orders", filters, page],
    queryFn: async () => {
      const { data } = await api.get<Page<AdminOrderListItem>>("/api/v1/admin/orders", {
        params: { ...filters, page, size: 20 },
      });
      return data;
    },
  });
}

export function useAdminOrderDetail(id: string | undefined) {
  return useQuery({
    queryKey: ["admin-order-detail", id],
    queryFn: async () => {
      const { data } = await api.get<AdminOrderDetail>(`/api/v1/admin/orders/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

/**
 * Mirrors the backend's ALLOWED_TRANSITIONS map in OrderService — kept here as a
 * client-side hint only (the button list this drives), never the actual authorization;
 * the backend re-validates every transition regardless of what the UI offers.
 *
 * PENDING_PAYMENT -> PAID is deliberately absent: the only trusted way an order
 * becomes PAID is the Razorpay webhook handler, never this generic admin endpoint —
 * the backend has rejected this transition since Phase 4, so offering it here would
 * just be a button that always 400s.
 *
 * PAID/PROCESSING -> CANCELLED are also deliberately absent (production-readiness
 * hardening pass): cancelling a paid order through this generic endpoint used to
 * restock the order with no refund ever happening, silently losing the customer's
 * payment. A PAID/PROCESSING/SHIPPED/DELIVERED order can only be cancelled via the
 * "Refund order" action below, which actually reverses the Razorpay charge first.
 *
 * REFUNDED is excluded from every "from" status's option list for a related reason:
 * offering it as just another item in this generic list would misleadingly suggest
 * selecting it actually refunds the customer's money, when only RefundService (the
 * dedicated "Refund order" flow) can ever set that status.
 */
const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  PENDING_PAYMENT: ["CANCELLED"],
  PAID: ["PROCESSING"],
  PROCESSING: ["SHIPPED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
  REFUNDED: [],
};

export function validNextStatuses(current: OrderStatus): OrderStatus[] {
  return NEXT_STATUSES[current] ?? [];
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: OrderStatus }) => {
      const { data } = await api.patch<OrderResponse>(`/api/v1/admin/orders/${id}/status`, { status });
      return data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      queryClient.invalidateQueries({ queryKey: ["admin-order-detail", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["admin-audit-logs"] });
    },
  });
}

// --- refunds (admin) ---

export type RefundStatus = "REQUESTED" | "PROCESSING" | "SUCCEEDED" | "FAILED";

export interface RefundResponse {
  id: string;
  orderId: string;
  razorpayPaymentId: string;
  razorpayRefundId: string | null;
  amount: number;
  currency: string;
  status: RefundStatus;
  reason: string;
  failureReason: string | null;
  createdAt: string;
  updatedAt: string;
}

/** No amount field — full-refund-only, server-computed. See RefundDto.RefundRequest on
 *  the backend for why. */
export function useRefundOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      const { data } = await api.post<RefundResponse>(`/api/v1/admin/orders/${id}/refund`, { reason });
      return data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      queryClient.invalidateQueries({ queryKey: ["admin-order-detail", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["order-refunds", variables.id] });
      queryClient.invalidateQueries({ queryKey: ["admin-audit-logs"] });
    },
  });
}

export function useOrderRefunds(orderId: string | undefined) {
  return useQuery({
    queryKey: ["order-refunds", orderId],
    queryFn: async () => {
      const { data } = await api.get<RefundResponse[]>(`/api/v1/admin/orders/${orderId}/refunds`);
      return data;
    },
    enabled: !!orderId,
  });
}

// --- payments (admin, read-only — the refund action lives in useRefundOrder above) ---

export interface AdminPaymentListItem {
  orderId: string;
  userId: string;
  customerEmail: string | null;
  customerPhone: string | null;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  amount: number;
  orderStatus: OrderStatus;
  refundStatus: RefundStatus | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminPaymentDetail {
  orderId: string;
  userId: string;
  customerEmail: string | null;
  customerPhone: string | null;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  amount: number;
  orderStatus: OrderStatus;
  refunds: RefundResponse[];
  createdAt: string;
  updatedAt: string;
}

export interface PaymentFilters {
  q?: string;
  orderStatus?: OrderStatus;
  refundStatus?: RefundStatus;
  unrefundedOnly?: boolean;
  from?: string;
  to?: string;
}

export function useAdminPayments(filters: PaymentFilters, page = 0) {
  return useQuery({
    queryKey: ["admin-payments", filters, page],
    queryFn: async () => {
      const { data } = await api.get<Page<AdminPaymentListItem>>("/api/v1/admin/payments", {
        params: { ...filters, page, size: 20 },
      });
      return data;
    },
  });
}

export function useAdminPaymentDetail(id: string | undefined) {
  return useQuery({
    queryKey: ["admin-payment-detail", id],
    queryFn: async () => {
      const { data } = await api.get<AdminPaymentDetail>(`/api/v1/admin/payments/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

// --- coupons (admin) ---

export type DiscountType = "PERCENTAGE" | "FIXED";

export interface Coupon {
  id: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderAmount: number | null;
  maxRedemptions: number | null;
  timesRedeemed: number;
  expiresAt: string | null;
  active: boolean;
  createdAt: string;
}

export interface CreateCouponRequest {
  code: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderAmount?: number;
  maxRedemptions?: number;
  expiresAt?: string;
}

export function useAdminCoupons(page = 0) {
  return useQuery({
    queryKey: ["admin-coupons", page],
    queryFn: async () => {
      const { data } = await api.get<Page<Coupon>>("/api/v1/admin/coupons", { params: { page, size: 20 } });
      return data;
    },
  });
}

export function useCreateCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateCouponRequest) => {
      const { data } = await api.post<Coupon>("/api/v1/admin/coupons", payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-coupons"] });
      queryClient.invalidateQueries({ queryKey: ["admin-audit-logs"] });
    },
  });
}

export function useSetCouponActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, active }: { id: string; active: boolean }) => {
      const { data } = await api.patch<Coupon>(`/api/v1/admin/coupons/${id}/active`, null, { params: { active } });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-coupons"] });
      queryClient.invalidateQueries({ queryKey: ["admin-audit-logs"] });
    },
  });
}

// --- audit logs (admin, read-only — no mutation hooks by design) ---

export type AuditAction =
  | "CUSTOMER_ENABLED"
  | "CUSTOMER_DISABLED"
  | "CUSTOMER_FORCE_LOGOUT"
  | "CUSTOMER_PASSWORD_RESET_TRIGGERED"
  | "ORDER_STATUS_CHANGED"
  | "REFUND_REQUESTED"
  | "REFUND_SUCCEEDED"
  | "REFUND_FAILED"
  | "PRODUCT_CREATED"
  | "PRODUCT_UPDATED"
  | "PRODUCT_DEACTIVATED"
  | "PRODUCT_REACTIVATED"
  | "COUPON_CREATED"
  | "COUPON_ENABLED"
  | "COUPON_DISABLED"
  | "BANNER_CREATED"
  | "BANNER_UPDATED"
  | "BANNER_DELETED"
  | "CATEGORY_CREATED"
  | "CATEGORY_UPDATED"
  | "SETTINGS_CHANGED";

export type AuditTargetType = "CUSTOMER" | "ORDER" | "PRODUCT" | "COUPON" | "BANNER" | "CATEGORY" | "SETTINGS";

export interface AuditLogEntry {
  id: string;
  adminUserId: string;
  action: AuditAction;
  targetType: AuditTargetType;
  targetId: string | null;
  beforeData: string | null;
  afterData: string | null;
  reason: string | null;
  ipAddress: string | null;
  createdAt: string;
}

export interface AuditLogFilters {
  action?: AuditAction;
  targetType?: AuditTargetType;
  adminUserId?: string;
  targetId?: string;
  from?: string; // ISO instant
  to?: string; // ISO instant
}

export function useAuditLogs(filters: AuditLogFilters, page = 0) {
  return useQuery({
    queryKey: ["admin-audit-logs", filters, page],
    queryFn: async () => {
      const { data } = await api.get<Page<AuditLogEntry>>("/api/v1/admin/audit-logs", {
        params: { ...filters, page, size: 30 },
      });
      return data;
    },
  });
}

// --- products (admin) ---

export interface ProductWriteInput {
  name: string;
  categorySlug: string;
  activeIngredient?: string;
  activePercentage?: string;
  description?: string;
  price: number;
  stockQuantity: number;
  imageUrl?: string;
}

export function useAdminProductList(page = 0) {
  return useQuery({
    queryKey: ["admin-products", page],
    queryFn: async () => {
      const { data } = await api.get<Page<Product>>("/api/v1/products/admin/all", { params: { page, size: 50 } });
      return data;
    },
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: ProductWriteInput) => {
      const { data } = await api.post<Product>("/api/v1/products", input);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input, active }: { id: string; input: ProductWriteInput; active: boolean }) => {
      const { data } = await api.put<Product>(`/api/v1/products/${id}`, { ...input, active });
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      // The product-detail page (ProductDetailPage) caches by slug, not id — an edited
      // name/price/description/image previously stayed stale there until the cache
      // happened to expire on its own.
      queryClient.invalidateQueries({ queryKey: ["product", data.slug] });
    },
  });
}

/** POST /api/v1/products/{id}/image — reuses ProductImageService/S3 on the backend.
 *  Requires the product to already exist, so this is only usable when editing (see
 *  AdminProductForm: a new product is created first, then this can run against its id). */
export function useUploadProductImage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, file }: { id: string; file: File }) => {
      const formData = new FormData();
      formData.append("file", file);
      const { data } = await api.post<Product>(`/api/v1/products/${id}/image`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["product", data.slug] });
    },
  });
}

export function useSetProductActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, active, slug }: { id: string; active: boolean; slug: string }) => {
      if (active) {
        await api.post(`/api/v1/products/${id}/reactivate`);
      } else {
        await api.delete(`/api/v1/products/${id}`);
      }
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      // A deactivated product must disappear from its own detail page immediately (it
      // 404s server-side now — see ProductRepository#findBySlugAndActiveTrue — but the
      // cached copy would otherwise keep rendering until it happened to go stale).
      queryClient.invalidateQueries({ queryKey: ["product", variables.slug] });
    },
  });
}

// --- inventory (admin) ---
//
// Manual admin stock changes (Phase 7) — separate from, and does not replace, the
// existing checkout/restock stock lifecycle (that's not exposed as an API at all; it
// happens automatically inside order creation/cancellation/refund on the backend).
// See InventoryService's javadoc on the backend for how the two stay safe together.

export type InventoryStatus = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";
export type MovementType = "STOCK_IN" | "STOCK_OUT" | "ADJUSTMENT";

export interface InventoryListItem {
  productId: string;
  name: string;
  slug: string;
  categoryName: string;
  stockQuantity: number;
  status: InventoryStatus;
  active: boolean;
  updatedAt: string;
}

export interface InventoryDetail {
  productId: string;
  name: string;
  slug: string;
  categoryName: string;
  stockQuantity: number;
  lowStockThreshold: number;
  status: InventoryStatus;
  active: boolean;
  updatedAt: string;
}

export interface InventoryMovementItem {
  id: string;
  productId: string;
  movementType: MovementType;
  quantityChange: number;
  stockBefore: number;
  stockAfter: number;
  reason: string | null;
  createdBy: string;
  createdByEmail: string | null;
  createdAt: string;
}

export interface InventoryStockResult {
  productId: string;
  stockQuantity: number;
  movement: InventoryMovementItem;
}

export interface InventoryFilters {
  q?: string;
  status?: InventoryStatus;
}

export function useInventoryList(filters: InventoryFilters, page = 0) {
  return useQuery({
    queryKey: ["admin-inventory", filters, page],
    queryFn: async () => {
      const { data } = await api.get<Page<InventoryListItem>>("/api/v1/admin/inventory", {
        params: { ...filters, page, size: 20 },
      });
      return data;
    },
  });
}

export function useInventoryDetail(productId: string | undefined) {
  return useQuery({
    queryKey: ["admin-inventory-detail", productId],
    queryFn: async () => {
      const { data } = await api.get<InventoryDetail>(`/api/v1/admin/inventory/${productId}`);
      return data;
    },
    enabled: !!productId,
  });
}

export function useInventoryMovements(productId: string | undefined, page = 0) {
  return useQuery({
    queryKey: ["admin-inventory-movements", productId, page],
    queryFn: async () => {
      const { data } = await api.get<Page<InventoryMovementItem>>(
        `/api/v1/admin/inventory/${productId}/movements`,
        { params: { page, size: 20 } }
      );
      return data;
    },
    enabled: !!productId,
  });
}

/** Shared by useStockIn/useStockOut/useAdjustStock — a successful stock change
 *  invalidates the inventory list/detail/history queries for the affected product AND
 *  the admin dashboard (its low-stock panel reads the same underlying stock numbers —
 *  see DashboardService#buildLowStock — so a stale dashboard after a stock change would
 *  be confusing), matching the existing invalidate-everything-touched pattern used by
 *  useCreateProduct/useUpdateProduct above. */
function invalidateInventory(queryClient: ReturnType<typeof useQueryClient>, productId: string) {
  queryClient.invalidateQueries({ queryKey: ["admin-inventory"] });
  queryClient.invalidateQueries({ queryKey: ["admin-inventory-detail", productId] });
  queryClient.invalidateQueries({ queryKey: ["admin-inventory-movements", productId] });
  queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
  queryClient.invalidateQueries({ queryKey: ["admin-products"] });
  queryClient.invalidateQueries({ queryKey: ["products"] });
  // Stock changes affect "in stock"/"out of stock" state on the product detail page too.
  queryClient.invalidateQueries({ queryKey: ["product"] });
}

export function useStockIn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ productId, quantity, reason }: { productId: string; quantity: number; reason?: string }) => {
      const { data } = await api.post<InventoryStockResult>(`/api/v1/admin/inventory/${productId}/stock-in`, {
        quantity,
        reason,
      });
      return data;
    },
    onSuccess: (_data, { productId }) => invalidateInventory(queryClient, productId),
  });
}

export function useStockOut() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ productId, quantity, reason }: { productId: string; quantity: number; reason?: string }) => {
      const { data } = await api.post<InventoryStockResult>(`/api/v1/admin/inventory/${productId}/stock-out`, {
        quantity,
        reason,
      });
      return data;
    },
    onSuccess: (_data, { productId }) => invalidateInventory(queryClient, productId),
  });
}

export function useAdjustStock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      productId,
      targetStock,
      reason,
    }: {
      productId: string;
      targetStock: number;
      reason?: string;
    }) => {
      const { data } = await api.post<InventoryStockResult>(`/api/v1/admin/inventory/${productId}/adjust`, {
        targetStock,
        reason,
      });
      return data;
    },
    onSuccess: (_data, { productId }) => invalidateInventory(queryClient, productId),
  });
}
