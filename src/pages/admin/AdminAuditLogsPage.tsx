import { Fragment, useState } from "react";
import { useAuditLogs, type AuditAction, type AuditTargetType } from "../../hooks/useAdmin";

const ACTIONS: AuditAction[] = [
  "CUSTOMER_ENABLED",
  "CUSTOMER_DISABLED",
  "CUSTOMER_FORCE_LOGOUT",
  "CUSTOMER_PASSWORD_RESET_TRIGGERED",
  "ORDER_STATUS_CHANGED",
  "REFUND_REQUESTED",
  "REFUND_SUCCEEDED",
  "REFUND_FAILED",
  "PRODUCT_CREATED",
  "PRODUCT_UPDATED",
  "PRODUCT_DEACTIVATED",
  "PRODUCT_REACTIVATED",
  "COUPON_CREATED",
  "COUPON_ENABLED",
  "COUPON_DISABLED",
  "BANNER_CREATED",
  "BANNER_UPDATED",
  "BANNER_DELETED",
  "CATEGORY_CREATED",
  "CATEGORY_UPDATED",
  "SETTINGS_CHANGED",
];

const TARGET_TYPES: AuditTargetType[] = ["CUSTOMER", "ORDER", "PRODUCT", "COUPON", "BANNER", "CATEGORY", "SETTINGS"];

export function AdminAuditLogsPage() {
  const [action, setAction] = useState<AuditAction | "">("");
  const [targetType, setTargetType] = useState<AuditTargetType | "">("");
  const [targetId, setTargetId] = useState("");
  const [page, setPage] = useState(0);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data, isLoading, isError } = useAuditLogs(
    {
      action: action || undefined,
      targetType: targetType || undefined,
      targetId: targetId.trim() || undefined,
    },
    page
  );

  return (
    <div>
      <h1 className="font-display text-3xl mb-2">Audit Logs</h1>
      <p className="text-[13px] text-muted mb-6">
        A record of sensitive admin actions. This list cannot be edited or deleted.
      </p>

      <div className="flex flex-wrap gap-3 mb-4">
        <select
          value={action}
          onChange={(e) => {
            setAction(e.target.value as AuditAction | "");
            setPage(0);
          }}
          className="border border-line px-3 py-2 text-[13px] bg-surface"
        >
          <option value="">All actions</option>
          {ACTIONS.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>

        <select
          value={targetType}
          onChange={(e) => {
            setTargetType(e.target.value as AuditTargetType | "");
            setPage(0);
          }}
          className="border border-line px-3 py-2 text-[13px] bg-surface"
        >
          <option value="">All target types</option>
          {TARGET_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Target ID"
          value={targetId}
          onChange={(e) => {
            setTargetId(e.target.value);
            setPage(0);
          }}
          className="border border-line px-3 py-2 text-[13px] bg-surface"
        />
      </div>

      {isLoading && <p className="text-muted">Loading...</p>}
      {isError && <p className="text-[13px] text-red-700">Couldn't load audit logs. Try again shortly.</p>}
      {!isLoading && !isError && data?.content.length === 0 && (
        <p className="text-muted text-[13px]">No audit entries match these filters.</p>
      )}

      {!isLoading && data && data.content.length > 0 && (
        <>
          <div className="border border-line bg-surface overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-line text-left text-muted uppercase text-[11px] tracking-wide">
                  <th className="px-4 py-3">Time</th>
                  <th className="px-4 py-3">Admin</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {data.content.map((entry) => (
                  <Fragment key={entry.id}>
                    <tr className="border-b border-line last:border-0">
                      <td className="px-4 py-3 text-muted whitespace-nowrap">
                        {new Date(entry.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 font-mono text-[12px] text-muted">
                        {entry.adminUserId.slice(0, 8)}
                      </td>
                      <td className="px-4 py-3">{entry.action}</td>
                      <td className="px-4 py-3 text-muted">
                        {entry.targetType}
                        {entry.targetId ? ` · ${entry.targetId.slice(0, 12)}` : ""}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
                          className="text-[11px] uppercase tracking-wide text-muted hover:text-ink border border-line px-3 py-1.5"
                        >
                          {expandedId === entry.id ? "Hide" : "Details"}
                        </button>
                      </td>
                    </tr>
                    {expandedId === entry.id && (
                      <tr className="border-b border-line bg-bg">
                        <td colSpan={5} className="px-4 py-3">
                          <div className="grid md:grid-cols-2 gap-4 text-[12px]">
                            <div>
                              <p className="text-muted uppercase tracking-wide text-[10px] mb-1">Before</p>
                              <pre className="whitespace-pre-wrap break-all">
                                {entry.beforeData ?? "—"}
                              </pre>
                            </div>
                            <div>
                              <p className="text-muted uppercase tracking-wide text-[10px] mb-1">After</p>
                              <pre className="whitespace-pre-wrap break-all">
                                {entry.afterData ?? "—"}
                              </pre>
                            </div>
                          </div>
                          {entry.ipAddress && (
                            <p className="text-muted text-[11px] mt-2">IP: {entry.ipAddress}</p>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between mt-4 text-[13px]">
            <span className="text-muted">
              Page {data.number + 1} of {Math.max(data.totalPages, 1)} · {data.totalElements} total
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={data.number === 0}
                className="text-[11px] uppercase tracking-wide text-muted hover:text-ink border border-line px-3 py-1.5 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={data.number + 1 >= data.totalPages}
                className="text-[11px] uppercase tracking-wide text-muted hover:text-ink border border-line px-3 py-1.5 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
