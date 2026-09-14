import type { ReactNode } from "react";
import { useParams, Link } from "react-router-dom";
import {
  useAdminCustomerDetail,
  useSetCustomerEnabled,
  useForceLogoutCustomer,
  useTriggerCustomerPasswordReset,
} from "../../hooks/useAdmin";
import { useToast } from "../../store/ToastContext";

const STATUS_COLOR: Record<string, string> = {
  PENDING_PAYMENT: "text-muted",
  PAID: "text-moss",
  PROCESSING: "text-moss",
  SHIPPED: "text-moss",
  DELIVERED: "text-moss",
  CANCELLED: "text-clay",
  REFUNDED: "text-clay",
};

export function AdminCustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, isError } = useAdminCustomerDetail(id);
  const setEnabled = useSetCustomerEnabled();
  const forceLogout = useForceLogoutCustomer();
  const triggerReset = useTriggerCustomerPasswordReset();
  const { showToast } = useToast();

  if (isLoading) return <p className="text-muted">Loading...</p>;
  if (isError || !data) return <p className="text-[13px] text-red-700">Couldn't load this customer.</p>;

  const { overview, orders, addresses, wishlist, reviews, activity } = data;
  const totalSpent = orders
    .filter((o) => o.status !== "CANCELLED" && o.status !== "PENDING_PAYMENT")
    .reduce((sum, o) => sum + o.total, 0);

  const handleToggle = () => {
    const verb = overview.enabled ? "Disable" : "Enable";
    if (!window.confirm(`${verb} this customer's account?`)) return;
    setEnabled.mutate(
      { id: overview.id, enabled: !overview.enabled },
      {
        onSuccess: () => showToast(overview.enabled ? "Account disabled" : "Account enabled", "success"),
        onError: (err: any) => showToast(err?.response?.data?.error ?? "Could not update account status", "error"),
      }
    );
  };

  const handleForceLogout = () => {
    if (!window.confirm("Force logout this customer's active sessions? They will need to log in again.")) return;
    forceLogout.mutate(overview.id, {
      onSuccess: (result) => showToast(result.message, "success"),
      onError: (err: any) => showToast(err?.response?.data?.error ?? "Could not revoke sessions", "error"),
    });
  };

  const handlePasswordReset = () => {
    if (!window.confirm("Trigger password reset for this customer? They'll receive a reset email.")) return;
    triggerReset.mutate(overview.id, {
      onSuccess: (result) => showToast(result.message, "success"),
      onError: (err: any) => showToast(err?.response?.data?.error ?? "Could not trigger password reset", "error"),
    });
  };

  return (
    <div>
      <Link to="/admin/customers" className="text-[13px] text-muted hover:text-ink mb-4 inline-block">
        ← Back to customers
      </Link>
      <h1 className="font-display text-3xl mb-6">{overview.email ?? overview.phone ?? "Customer"}</h1>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Overview */}
        <section className="border border-line bg-surface p-5">
          <h2 className="text-[11px] uppercase tracking-wide text-muted mb-3">Overview</h2>
          <dl className="text-[13px] space-y-1.5">
            <Row label="Customer ID" value={<span className="font-mono text-[12px]">{overview.id}</span>} />
            <Row label="Email" value={overview.email ?? "—"} />
            <Row label="Phone" value={overview.phone ?? "—"} />
            <Row label="Registered" value={new Date(overview.createdAt).toLocaleString()} />
            <Row
              label="Status"
              value={<span className={overview.enabled ? "text-moss" : "text-clay"}>{overview.enabled ? "Active" : "Disabled"}</span>}
            />
            <Row
              label="Email verified"
              value={<span className={overview.emailVerified ? "text-moss" : "text-muted"}>{overview.emailVerified ? "Yes" : "No"}</span>}
            />
          </dl>
        </section>

        {/* Activity */}
        <section className="border border-line bg-surface p-5">
          <h2 className="text-[11px] uppercase tracking-wide text-muted mb-3">Activity</h2>
          <dl className="text-[13px] space-y-1.5">
            <Row label="Registered" value={new Date(activity.registeredAt).toLocaleString()} />
            <Row label="Failed login attempts" value={String(activity.failedLoginAttempts)} />
            <Row
              label="Currently locked"
              value={
                <span className={activity.currentlyLocked ? "text-clay" : "text-muted"}>
                  {activity.currentlyLocked ? `Yes, until ${new Date(activity.lockedUntil!).toLocaleString()}` : "No"}
                </span>
              }
            />
          </dl>
          <p className="text-[11px] text-muted mt-3">
            Login-timestamp history isn't recorded by this application — only the state above is available.
          </p>
        </section>

        {/* Administrative actions */}
        <section className="border border-line bg-surface p-5 md:col-span-2">
          <h2 className="text-[11px] uppercase tracking-wide text-muted mb-3">Administrative actions</h2>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleToggle}
              disabled={setEnabled.isPending}
              className="text-[11px] uppercase tracking-wide border border-line px-4 py-2 hover:text-ink text-muted disabled:opacity-40"
            >
              {overview.enabled ? "Disable account" : "Enable account"}
            </button>
            <button
              onClick={handleForceLogout}
              disabled={forceLogout.isPending}
              className="text-[11px] uppercase tracking-wide border border-line px-4 py-2 hover:text-ink text-muted disabled:opacity-40"
            >
              Force logout
            </button>
            <button
              onClick={handlePasswordReset}
              disabled={!overview.email || triggerReset.isPending}
              title={!overview.email ? "This customer signs in with a phone number and has no password" : undefined}
              className="text-[11px] uppercase tracking-wide border border-line px-4 py-2 hover:text-ink text-muted disabled:opacity-40"
            >
              Trigger password reset
            </button>
          </div>
          <p className="text-[11px] text-muted mt-3">
            Force logout revokes this customer's refresh sessions — a token they already hold will still work until it
            naturally expires (within 15 minutes), consistent with this application's JWT design.
          </p>
        </section>

        {/* Orders / Payments */}
        <section className="border border-line bg-surface p-5 md:col-span-2">
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="text-[11px] uppercase tracking-wide text-muted">Orders & payments</h2>
            <span className="text-[13px] text-muted">
              {orders.length} order{orders.length === 1 ? "" : "s"} · ₹{totalSpent.toFixed(2)} total spent
            </span>
          </div>
          {orders.length === 0 ? (
            <p className="text-muted text-[13px]">No orders yet.</p>
          ) : (
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-line text-left text-muted uppercase text-[11px] tracking-wide">
                  <th className="py-2">Order</th>
                  <th className="py-2">Date</th>
                  <th className="py-2">Total</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-b border-line last:border-0">
                    <td className="py-2 font-mono">{o.id.slice(0, 8)}</td>
                    <td className="py-2 text-muted">{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td className="py-2 font-mono">₹{o.total}</td>
                    <td className={`py-2 ${STATUS_COLOR[o.status] ?? "text-muted"}`}>{o.status.replace("_", " ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="text-[11px] text-muted mt-2">
            Payment status is shown as the order's own status — this application does not yet have a separate payment
            record beyond the order itself.
          </p>
        </section>

        {/* Addresses */}
        <section className="border border-line bg-surface p-5">
          <h2 className="text-[11px] uppercase tracking-wide text-muted mb-3">Addresses</h2>
          {addresses.length === 0 ? (
            <p className="text-muted text-[13px]">No saved addresses.</p>
          ) : (
            <ul className="text-[13px] space-y-3">
              {addresses.map((a) => (
                <li key={a.id} className="border-b border-line last:border-0 pb-3 last:pb-0">
                  {a.label && <span className="text-muted text-[11px] uppercase tracking-wide">{a.label}</span>}
                  <p>{a.recipientName} · {a.phone}</p>
                  <p className="text-muted">
                    {a.line1}{a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} {a.postalCode}, {a.country}
                  </p>
                  {a.isDefault && <span className="text-moss text-[11px]">Default</span>}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Wishlist */}
        <section className="border border-line bg-surface p-5">
          <h2 className="text-[11px] uppercase tracking-wide text-muted mb-3">Wishlist</h2>
          {wishlist.products.length === 0 ? (
            <p className="text-muted text-[13px]">Nothing wishlisted.</p>
          ) : (
            <ul className="text-[13px] space-y-1">
              {wishlist.products.map((p) => (
                <li key={p.id}>{p.name}</li>
              ))}
            </ul>
          )}
        </section>

        {/* Reviews */}
        <section className="border border-line bg-surface p-5 md:col-span-2">
          <h2 className="text-[11px] uppercase tracking-wide text-muted mb-3">Reviews</h2>
          {reviews.length === 0 ? (
            <p className="text-muted text-[13px]">No reviews written.</p>
          ) : (
            <ul className="text-[13px] space-y-3">
              {reviews.map((r) => (
                <li key={r.id} className="border-b border-line last:border-0 pb-3 last:pb-0">
                  <span className="text-moss">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span>{" "}
                  <span className="text-muted">{new Date(r.createdAt).toLocaleDateString()}</span>
                  {r.comment && <p className="mt-1">{r.comment}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  );
}
