export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  displayOrder: number;
  active: boolean;
}

/** GET /api/v1/admin/categories shape — adds activeProductCount so the admin UI can
 *  warn before deactivating a category that still has active products under it. */
export interface AdminCategory extends Category {
  activeProductCount: number;
}

export interface CategoryRef {
  id: string;
  slug: string;
  name: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategoryRef;
  activeIngredient: string | null;
  activePercentage: string | null;
  description: string | null;
  price: number;
  stockQuantity: number;
  imageUrl: string | null;
  active: boolean;
  // Phase 12 — null/0/[] for admin-context responses that don't compute these
  // (create/update/etc); populated for storefront listing/detail responses.
  averageRating: number | null;
  reviewCount: number;
  badges: string[];
}

/** GET /api/v1/settings/public — the only business settings the storefront reads;
 *  every field is optional/nullable since an admin may not have set it yet. */
export interface PublicSettings {
  brandName: string;
  tagline: string;
  description: string;
  logoUrl: string | null;
  socialInstagram: string | null;
  socialFacebook: string | null;
  socialPinterest: string | null;
  supportEmail: string | null;
  supportPhone: string | null;
  address: string | null;
  hours: string | null;
  promoMessage: string | null;
  freeShippingThreshold: number | null;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface CartItem {
  productId: string;
  productName: string;
  productSlug: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface CartResponse {
  cartId: string;
  items: CartItem[];
  totalItems: number;
  subtotal: number;
}

export type OrderStatus =
  | "PENDING_PAYMENT"
  | "PAID"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUNDED";

export interface ShippingAddressInput {
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderResponse {
  id: string;
  status: OrderStatus;
  subtotal: number;
  couponCode: string | null;
  discountAmount: number;
  shippingFee: number;
  total: number;
  items: OrderItem[];
  createdAt: string;
}

export interface TrackOrderResponse {
  id: string;
  status: OrderStatus;
  total: number;
  items: OrderItem[];
  createdAt: string;
}

export interface Review {
  id: string;
  reviewerLabel: string;
  rating: number;
  comment: string | null;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface ReviewSummary {
  averageRating: number;
  totalReviews: number;
}

export interface CouponPreview {
  code: string;
  discountAmount: number;
  newTotal: number;
}

export interface Address {
  id: string;
  label: string | null;
  recipientName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface AccessTokenResponse {
  accessToken: string;
  expiresInSeconds: number;
  role: "CUSTOMER" | "ADMIN";
  userId: string;
}

export interface RegisterResponse {
  message: string;
}

export interface ProfileResponse {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  role: "CUSTOMER" | "ADMIN";
  enabled: boolean;
  emailVerified: boolean;
  googleLinked: boolean;
  createdAt: string;
}

// --- Phase 8: Google Sign-In / auth method settings ---

export interface AuthMethodsResponse {
  google: boolean;
  emailPassword: boolean;
  emailOtp: boolean;
  phoneOtp: boolean;
}

export interface RazorpayOrderResponse {
  orderId: string;
  razorpayOrderId: string;
  razorpayKeyId: string;
  amountPaise: number;
  currency: string;
}

export interface ApiErrorBody {
  timestamp: string;
  status: number;
  error: string;
  fields?: Record<string, string>;
}
