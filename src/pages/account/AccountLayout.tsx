import { NavLink, Outlet } from "react-router-dom";
import { User, Package, Heart, MapPin } from "lucide-react";

const NAV = [
  { to: "/account", label: "Profile", icon: User, end: true },
  { to: "/account/orders", label: "Orders", icon: Package, end: false },
  { to: "/account/addresses", label: "Addresses", icon: MapPin, end: false },
  { to: "/account/wishlist", label: "Wishlist", icon: Heart, end: false },
];

export function AccountLayout() {
  return (
    <div className="max-w-4xl mx-auto px-5 py-10 grid md:grid-cols-[160px_1fr] gap-8">
      <aside>
        <p className="font-display text-xl mb-6">My Account</p>
        <nav className="flex md:flex-col gap-1">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 text-[13px] transition-colors ${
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
      <div>
        <Outlet />
      </div>
    </div>
  );
}
