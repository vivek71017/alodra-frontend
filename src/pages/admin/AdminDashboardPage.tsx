import { useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useDashboard } from "../../hooks/useAdmin";
import type {
  DashboardOrderPoint,
  DashboardOverview,
  DashboardRange,
  DashboardRevenuePoint,
  DashboardStatusCount,
} from "../../hooks/useAdmin";
import type { OrderStatus } from "../../types";

const RANGE_OPTIONS: { value: DashboardRange; label: string }[] = [
  { value: "TODAY", label: "Today" },
  { value: "LAST_7_DAYS", label: "7D" },
  { value: "LAST_30_DAYS", label: "30D" },
  { value: "THIS_MONTH", label: "This month" },
  { value: "CUSTOM", label: "Custom" },
];

const STATUS_COLOR: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "text-muted",
  PAID: "text-moss",
  PROCESSING: "text-moss",
  SHIPPED: "text-moss",
  DELIVERED: "text-moss",
  CANCELLED: "text-clay",
  REFUNDED: "text-clay",
};

function money(n: number) {
  return `₹${n.toFixed(2)}`;
}

export function AdminDashboardPage() {
  const [range, setRange] = useState<DashboardRange>("LAST_30_DAYS");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");

  // Both boundaries are pinned to explicit UTC (not `new Date(...).toISOString()`,
  // whose handling of a bare "YYYY-MM-DD" vs "YYYY-MM-DDTHH:mm:ss" string differs:
  // the former parses as UTC, the latter as the browser's LOCAL time zone — mixing
  // them would make `from` UTC-aligned but `to` local-time-aligned in the same
  // request). The backend's preset ranges (Today/This month) are also UTC-day
  // boundaries — see DashboardService — so this keeps custom ranges consistent with
  // presets instead of introducing a second, silently different timezone rule.
  const isoFrom = range === "CUSTOM" && customFrom ? `${customFrom}T00:00:00.000Z` : undefined;
  const isoTo = range === "CUSTOM" && customTo ? `${customTo}T23:59:59.999Z` : undefined;

  const { data, isLoading, isError } = useDashboard(range, isoFrom, isoTo);

  return (
    <div>
      <h1 className="font-display text-3xl mb-6">Dashboard</h1>

      <div className="flex flex-wrap items-end gap-3 mb-6">
        <div className="flex gap-1 border border-line bg-surface p-1">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setRange(opt.value)}
              className={`px-3 py-1.5 text-[12px] transition-colors ${
                range === opt.value ? "bg-ink text-surface" : "text-muted hover:text-ink"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {range === "CUSTOM" && (
          <>
            <label className="text-[11px] text-muted flex flex-col gap-1">
              From
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="border border-line px-3 py-2 text-[13px] bg-surface"
              />
            </label>
            <label className="text-[11px] text-muted flex flex-col gap-1">
              To
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="border border-line px-3 py-2 text-[13px] bg-surface"
              />
            </label>
          </>
        )}
      </div>

      {isError && (
        <p className="text-[13px] text-red-700 mb-4">Couldn't load the dashboard. Try again shortly.</p>
      )}

      {range === "CUSTOM" && (!customFrom || !customTo) && (
        <p className="text-muted text-[13px] mb-4">Pick both a start and end date to load a custom range.</p>
      )}

      {isLoading && <OverviewSkeleton />}

      {!isLoading && !isError && data && (
        <>
          <OverviewCards overview={data.overview} />

          <div className="grid lg:grid-cols-2 gap-4 mt-6">
            <Panel title="Revenue over time">
              {data.revenueSeries.length === 0 ? (
                <EmptyPanel />
              ) : (
                <RevenueLineChart points={data.revenueSeries} />
              )}
            </Panel>
            <Panel title="Orders over time">
              {data.orderSeries.length === 0 ? <EmptyPanel /> : <OrdersBarChart points={data.orderSeries} />}
            </Panel>
          </div>

          <div className="grid lg:grid-cols-2 gap-4 mt-4">
            <Panel title="Order status">
              {data.orderStatusBreakdown.every((s) => s.count === 0) ? (
                <EmptyPanel />
              ) : (
                <StatusBreakdown statuses={data.orderStatusBreakdown} />
              )}
            </Panel>
            <Panel title="Refunds">
              <div className="grid grid-cols-2 gap-4 text-[13px]">
                <Metric label="Refunded amount" value={money(data.refundMetrics.refundedAmount)} />
                <Metric
                  label="Refund rate"
                  value={
                    data.refundMetrics.refundRatePercent == null
                      ? "—"
                      : `${data.refundMetrics.refundRatePercent}%`
                  }
                />
                <Metric label="Succeeded" value={data.refundMetrics.succeededCount} />
                <Metric label="Failed" value={data.refundMetrics.failedCount} />
                <Metric label="Requested" value={data.refundMetrics.requestedCount} />
                <Metric label="Processing" value={data.refundMetrics.processingCount} />
              </div>
            </Panel>
          </div>

          <div className="grid lg:grid-cols-2 gap-4 mt-4">
            <Panel title="Top products">
              {data.topProducts.length === 0 ? (
                <EmptyPanel />
              ) : (
                <ul className="text-[13px] flex flex-col gap-2">
                  {data.topProducts.map((p) => (
                    <li key={p.productId} className="flex justify-between gap-3">
                      <span className="truncate">{p.productName}</span>
                      <span className="text-muted whitespace-nowrap">
                        {p.quantitySold} sold · {money(p.revenue)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
            <Panel title="Top categories">
              {data.topCategories.length === 0 ? (
                <EmptyPanel />
              ) : (
                <ul className="text-[13px] flex flex-col gap-2">
                  {data.topCategories.map((c) => (
                    <li key={c.categoryId} className="flex justify-between gap-3">
                      <span className="truncate">{c.categoryName}</span>
                      <span className="text-muted whitespace-nowrap">
                        {c.quantitySold} sold · {money(c.revenue)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>

          <div className="grid lg:grid-cols-[1fr_320px] gap-4 mt-4 mb-8">
            <Panel title="Recent orders">
              {data.recentOrders.length === 0 ? (
                <EmptyPanel />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-[13px]">
                    <thead>
                      <tr className="border-b border-line text-left text-muted uppercase text-[11px] tracking-wide">
                        <th className="py-2 pr-3">Order</th>
                        <th className="py-2 pr-3">Customer</th>
                        <th className="py-2 pr-3">Total</th>
                        <th className="py-2 pr-3">Status</th>
                        <th className="py-2 pr-3">Placed</th>
                        <th className="py-2"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recentOrders.map((o) => (
                        <tr key={o.orderId} className="border-b border-line last:border-0">
                          <td className="py-2 pr-3 font-mono">{o.orderId.slice(0, 8)}</td>
                          <td className="py-2 pr-3">
                            {o.customerEmail ?? o.customerPhone ?? <span className="text-muted">—</span>}
                          </td>
                          <td className="py-2 pr-3 font-mono">{money(o.total)}</td>
                          <td className={`py-2 pr-3 ${STATUS_COLOR[o.status]}`}>{o.status.replace("_", " ")}</td>
                          <td className="py-2 pr-3 text-muted">{new Date(o.createdAt).toLocaleDateString()}</td>
                          <td className="py-2">
                            <Link
                              to={`/admin/orders/${o.orderId}`}
                              className="text-[11px] uppercase tracking-wide text-muted hover:text-ink border border-line px-2 py-1 inline-block"
                            >
                              View
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>

            <Panel title="Low stock">
              {data.lowStockProducts.length === 0 ? (
                <p className="text-muted text-[13px]">All active products are above the low-stock threshold.</p>
              ) : (
                <ul className="text-[13px] flex flex-col gap-2">
                  {data.lowStockProducts.map((p) => (
                    <li key={p.productId} className="flex justify-between gap-3">
                      <span className="truncate">{p.name}</span>
                      <span className="text-clay whitespace-nowrap">{p.stockQuantity} left</span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        </>
      )}
    </div>
  );
}

function OverviewCards({ overview }: { overview: DashboardOverview }) {
  const cards = [
    { label: "Revenue", value: money(overview.grossRevenue), sub: `${money(overview.netRevenue)} net after refunds` },
    { label: "Orders", value: overview.totalOrders, sub: `${overview.paidOrders} paid` },
    { label: "Pending payment", value: overview.pendingPaymentOrders, sub: null },
    { label: "Average order value", value: money(overview.averageOrderValue), sub: null },
    { label: "Customers", value: overview.totalCustomers, sub: `+${overview.newCustomers} new` },
    { label: "Refunds", value: overview.refundCount, sub: `${money(overview.refundedAmount)} refunded` },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
      {cards.map((c) => (
        <div key={c.label} className="border border-line bg-surface p-5">
          <p className="text-[11px] uppercase tracking-wide text-muted mb-2">{c.label}</p>
          <p className="font-mono text-2xl">{c.value}</p>
          {c.sub && <p className="text-[12px] text-muted mt-1">{c.sub}</p>}
        </div>
      ))}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wide text-muted mb-1">{label}</p>
      <p className="font-mono text-lg">{value}</p>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border border-line bg-surface p-5">
      <h2 className="text-[13px] uppercase tracking-wide text-muted mb-4">{title}</h2>
      {children}
    </div>
  );
}

function EmptyPanel() {
  return <p className="text-muted text-[13px]">No data for this range.</p>;
}

function OverviewSkeleton() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="border border-line bg-surface p-5">
          <div className="h-3 w-1/2 bg-bg rounded mb-3" />
          <div className="h-6 w-2/3 bg-bg rounded" />
        </div>
      ))}
    </div>
  );
}

/** Dependency-free SVG line chart — no chart library exists in package.json, and
 *  installing one isn't available in this environment, so the dashboard renders its
 *  own minimal chart rather than add an unverified dependency. */
function RevenueLineChart({ points }: { points: DashboardRevenuePoint[] }) {
  const width = 600;
  const height = 160;
  const padding = 12;
  const max = Math.max(...points.map((p) => p.revenue), 0);

  const xFor = (i: number) =>
    points.length > 1 ? padding + (i * (width - padding * 2)) / (points.length - 1) : width / 2;
  const yFor = (v: number) => (max === 0 ? height - padding : height - padding - (v / max) * (height - padding * 2));

  const linePoints = points.map((p, i) => `${xFor(i)},${yFor(p.revenue)}`).join(" ");

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-40 text-moss" preserveAspectRatio="none">
        <polyline points={linePoints} fill="none" stroke="currentColor" strokeWidth={2} />
        {points.map((p, i) => (
          <circle key={i} cx={xFor(i)} cy={yFor(p.revenue)} r={2.5} fill="currentColor" />
        ))}
      </svg>
      <div className="flex justify-between text-[11px] text-muted mt-2">
        <span>{new Date(points[0].bucketStart).toLocaleDateString()}</span>
        <span>{new Date(points[points.length - 1].bucketStart).toLocaleDateString()}</span>
      </div>
    </div>
  );
}

function OrdersBarChart({ points }: { points: DashboardOrderPoint[] }) {
  const max = Math.max(...points.map((p) => p.orders), 1);

  return (
    <div>
      <div className="flex items-end gap-1 h-40">
        {points.map((p, i) => (
          <div key={i} className="flex-1 flex flex-col items-center justify-end h-full" title={`${p.orders} orders`}>
            <div
              className="w-full bg-moss/70"
              style={{ height: `${(p.orders / max) * 100}%`, minHeight: p.orders > 0 ? 2 : 0 }}
            />
          </div>
        ))}
      </div>
      <div className="flex justify-between text-[11px] text-muted mt-2">
        <span>{new Date(points[0].bucketStart).toLocaleDateString()}</span>
        <span>{new Date(points[points.length - 1].bucketStart).toLocaleDateString()}</span>
      </div>
    </div>
  );
}

function StatusBreakdown({ statuses }: { statuses: DashboardStatusCount[] }) {
  const max = Math.max(...statuses.map((s) => s.count), 1);

  return (
    <ul className="flex flex-col gap-2">
      {statuses.map((s) => (
        <li key={s.status} className="flex items-center gap-3 text-[13px]">
          <span className={`w-32 shrink-0 ${STATUS_COLOR[s.status]}`}>{s.status.replace("_", " ")}</span>
          <span className="flex-1 h-2 bg-bg">
            <span
              className="block h-full bg-moss"
              style={{ width: `${(s.count / max) * 100}%` }}
            />
          </span>
          <span className="font-mono w-10 text-right">{s.count}</span>
        </li>
      ))}
    </ul>
  );
}
