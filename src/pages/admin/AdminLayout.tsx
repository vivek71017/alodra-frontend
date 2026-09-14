import { NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, Package, ShoppingCart, Users, Image, Settings, Tag, History, CreditCard, Ticket, Boxes } from "lucide-react";

const NAV = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/customers", label: "Customers", icon: Users, end: false },
  { to: "/admin/orders", label: "Orders", icon: ShoppingCart, end: false },
  { to: "/admin/payments", label: "Payments", icon: CreditCard, end: false },
  { to: "/admin/products", label: "Products", icon: Package, end: false },
  { to: "/admin/inventory", label: "Inventory", icon: Boxes, end: false },
  { to: "/admin/coupons", label: "Coupons", icon: Ticket, end: false },
  { to: "/admin/banners", label: "Banners", icon: Image, end: false },
  { to: "/admin/categories", label: "Categories", icon: Tag, end: false },
  { to: "/admin/audit-logs", label: "Audit Logs", icon: History, end: false },
  { to: "/admin/settings", label: "Settings", icon: Settings, end: false },
];

export function AdminLayout() {
  return (
    <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-5 py-8 grid md:grid-cols-[200px_1fr] gap-8">
      <aside>
        <p className="font-display text-xl mb-6 hidden md:block">Admin</p>
        {/* Mobile: a horizontally scrollable pill row instead of the desktop vertical
            sidebar — with 11 sections, a wrapped/overflowing row was unusable on narrow
            screens. Desktop keeps the original vertical nav. */}
        <nav className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible pb-2 md:pb-0 -mx-5 px-5 md:mx-0 md:px-0">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 text-[13px] whitespace-nowrap shrink-0 transition-colors ${
                  isActive ? "bg-ink text-surface" : "text-muted hover:bg-surface hover:text-ink"
                }`
              }
            >
              <Icon size={15} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">
        <Outlet />
      </div>
    </div>
  );
}
