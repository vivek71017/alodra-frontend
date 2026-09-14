import { useState } from "react";
import { Link } from "react-router-dom";
import { useAdminCustomers, useSetCustomerEnabled } from "../../hooks/useAdmin";
import { useToast } from "../../store/ToastContext";

export function AdminCustomersPage() {
  const [q, setQ] = useState("");
  const [enabledFilter, setEnabledFilter] = useState<"" | "true" | "false">("");
  const [emailVerifiedFilter, setEmailVerifiedFilter] = useState<"" | "true" | "false">("");
  const [page, setPage] = useState(0);

  const { data, isLoading, isError } = useAdminCustomers(
    {
      q: q.trim() || undefined,
      enabled: enabledFilter === "" ? undefined : enabledFilter === "true",
      emailVerified: emailVerifiedFilter === "" ? undefined : emailVerifiedFilter === "true",
    },
    page
  );
  const setEnabled = useSetCustomerEnabled();
  const { showToast } = useToast();

  const handleToggle = (id: string, currentlyEnabled: boolean) => {
    const verb = currentlyEnabled ? "disable" : "enable";
    if (!window.confirm(`${verb === "disable" ? "Disable" : "Enable"} this customer's account?`)) {
      return;
    }
    setEnabled.mutate(
      { id, enabled: !currentlyEnabled },
      {
        onSuccess: () => showToast(currentlyEnabled ? "Account disabled" : "Account enabled", "success"),
        onError: (err: any) => showToast(err?.response?.data?.error ?? `Could not ${verb} this account`, "error"),
      }
    );
  };

  return (
    <div>
      <h1 className="font-display text-3xl mb-6">Customers</h1>

      <div className="flex flex-wrap gap-3 mb-4">
        <input
          type="text"
          placeholder="Search email, phone, or customer ID"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(0);
          }}
          className="border border-line px-3 py-2 text-[13px] bg-surface min-w-[260px]"
        />
        <select
          value={enabledFilter}
          onChange={(e) => {
            setEnabledFilter(e.target.value as "" | "true" | "false");
            setPage(0);
          }}
          className="border border-line px-3 py-2 text-[13px] bg-surface"
        >
          <option value="">Any status</option>
          <option value="true">Active</option>
          <option value="false">Disabled</option>
        </select>
        <select
          value={emailVerifiedFilter}
          onChange={(e) => {
            setEmailVerifiedFilter(e.target.value as "" | "true" | "false");
            setPage(0);
          }}
          className="border border-line px-3 py-2 text-[13px] bg-surface"
        >
          <option value="">Any email verification</option>
          <option value="true">Email verified</option>
          <option value="false">Email unverified</option>
        </select>
      </div>

      {isLoading && <p className="text-muted">Loading...</p>}
      {isError && <p className="text-[13px] text-red-700">Couldn't load customers. Try again shortly.</p>}
      {!isLoading && !isError && data?.content.length === 0 && (
        <p className="text-muted text-[13px]">No customers match these filters.</p>
      )}

      {!isLoading && data && data.content.length > 0 && (
        <>
          <div className="border border-line bg-surface overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-line text-left text-muted uppercase text-[11px] tracking-wide">
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Email verified</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {data.content.map((c) => (
                  <tr key={c.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3">{c.email ?? <span className="text-muted">—</span>}</td>
                    <td className="px-4 py-3">{c.phone ?? <span className="text-muted">—</span>}</td>
                    <td className="px-4 py-3 text-muted">{new Date(c.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <span className={c.emailVerified ? "text-moss" : "text-muted"}>{c.emailVerified ? "Yes" : "No"}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={c.enabled ? "text-moss" : "text-clay"}>{c.enabled ? "Active" : "Disabled"}</span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Link
                        to={`/admin/customers/${c.id}`}
                        className="text-[11px] uppercase tracking-wide text-muted hover:text-ink border border-line px-3 py-1.5 mr-2 inline-block"
                      >
                        View
                      </Link>
                      <button
                        onClick={() => handleToggle(c.id, c.enabled)}
                        disabled={setEnabled.isPending}
                        className="text-[11px] uppercase tracking-wide text-muted hover:text-ink border border-line px-3 py-1.5 disabled:opacity-40"
                      >
                        {c.enabled ? "Disable" : "Enable"}
                      </button>
                    </td>
                  </tr>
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
