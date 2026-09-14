import type { FormEvent } from "react";
import { useState } from "react";
import { useAdminCoupons, useCreateCoupon, useSetCouponActive } from "../../hooks/useAdmin";
import type { DiscountType } from "../../hooks/useAdmin";
import { useToast } from "../../store/ToastContext";

export function AdminCouponsPage() {
  const [page, setPage] = useState(0);
  const { data, isLoading, isError } = useAdminCoupons(page);
  const createCoupon = useCreateCoupon();
  const setActive = useSetCouponActive();
  const { showToast } = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<DiscountType>("PERCENTAGE");
  const [discountValue, setDiscountValue] = useState("");
  const [minOrderAmount, setMinOrderAmount] = useState("");
  const [maxRedemptions, setMaxRedemptions] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  const resetForm = () => {
    setCode("");
    setDiscountType("PERCENTAGE");
    setDiscountValue("");
    setMinOrderAmount("");
    setMaxRedemptions("");
    setExpiresAt("");
  };

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !discountValue) {
      showToast("Code and discount value are required", "error");
      return;
    }
    createCoupon.mutate(
      {
        code: code.trim().toUpperCase(),
        discountType,
        discountValue: Number(discountValue),
        minOrderAmount: minOrderAmount ? Number(minOrderAmount) : undefined,
        maxRedemptions: maxRedemptions ? Number(maxRedemptions) : undefined,
        expiresAt: expiresAt ? new Date(expiresAt).toISOString() : undefined,
      },
      {
        onSuccess: () => {
          showToast("Coupon created", "success");
          setFormOpen(false);
          resetForm();
        },
        onError: (err: any) => showToast(err?.response?.data?.error ?? "Could not create coupon", "error"),
      }
    );
  };

  const handleToggle = (id: string, currentlyActive: boolean) => {
    const verb = currentlyActive ? "deactivate" : "activate";
    if (!window.confirm(`${currentlyActive ? "Deactivate" : "Activate"} this coupon?`)) return;
    setActive.mutate(
      { id, active: !currentlyActive },
      {
        onSuccess: () => showToast(currentlyActive ? "Coupon deactivated" : "Coupon activated", "success"),
        onError: (err: any) => showToast(err?.response?.data?.error ?? `Could not ${verb} this coupon`, "error"),
      }
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl">Coupons</h1>
        <button
          onClick={() => setFormOpen((v) => !v)}
          className="text-[11px] uppercase tracking-wide border border-line px-4 py-2 hover:text-ink text-muted"
        >
          {formOpen ? "Cancel" : "New coupon"}
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleCreate} className="border border-line bg-surface p-5 mb-6 grid md:grid-cols-3 gap-4">
          <div>
            <label className="text-[11px] text-muted uppercase tracking-wide">Code</label>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="SAVE10"
              className="border border-line px-3 py-2 text-[13px] bg-bg w-full mt-1"
            />
          </div>
          <div>
            <label className="text-[11px] text-muted uppercase tracking-wide">Discount type</label>
            <select
              value={discountType}
              onChange={(e) => setDiscountType(e.target.value as DiscountType)}
              className="border border-line px-3 py-2 text-[13px] bg-bg w-full mt-1"
            >
              <option value="PERCENTAGE">Percentage</option>
              <option value="FIXED">Fixed amount</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] text-muted uppercase tracking-wide">
              Discount value {discountType === "PERCENTAGE" ? "(%)" : "(₹)"}
            </label>
            <input
              type="number"
              step="0.01"
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              className="border border-line px-3 py-2 text-[13px] bg-bg w-full mt-1"
            />
          </div>
          <div>
            <label className="text-[11px] text-muted uppercase tracking-wide">Minimum order amount (optional)</label>
            <input
              type="number"
              step="0.01"
              value={minOrderAmount}
              onChange={(e) => setMinOrderAmount(e.target.value)}
              className="border border-line px-3 py-2 text-[13px] bg-bg w-full mt-1"
            />
          </div>
          <div>
            <label className="text-[11px] text-muted uppercase tracking-wide">Max redemptions (optional)</label>
            <input
              type="number"
              value={maxRedemptions}
              onChange={(e) => setMaxRedemptions(e.target.value)}
              className="border border-line px-3 py-2 text-[13px] bg-bg w-full mt-1"
            />
          </div>
          <div>
            <label className="text-[11px] text-muted uppercase tracking-wide">Expires (optional)</label>
            <input
              type="date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="border border-line px-3 py-2 text-[13px] bg-bg w-full mt-1"
            />
          </div>
          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={createCoupon.isPending}
              className="text-[11px] uppercase tracking-wide bg-ink text-surface px-4 py-2 disabled:opacity-40"
            >
              {createCoupon.isPending ? "Creating..." : "Create coupon"}
            </button>
          </div>
        </form>
      )}

      {isLoading && <p className="text-muted">Loading...</p>}
      {isError && <p className="text-[13px] text-red-700">Couldn't load coupons. Try again shortly.</p>}
      {!isLoading && !isError && data?.content.length === 0 && (
        <p className="text-muted text-[13px]">No coupons yet.</p>
      )}

      {!isLoading && data && data.content.length > 0 && (
        <>
          <div className="border border-line bg-surface overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-line text-left text-muted uppercase text-[11px] tracking-wide">
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Discount</th>
                  <th className="px-4 py-3">Min order</th>
                  <th className="px-4 py-3">Usage</th>
                  <th className="px-4 py-3">Expires</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {data.content.map((c) => (
                  <tr key={c.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3 font-mono">{c.code}</td>
                    <td className="px-4 py-3">
                      {c.discountType === "PERCENTAGE" ? `${c.discountValue}%` : `₹${c.discountValue}`}
                    </td>
                    <td className="px-4 py-3 text-muted">{c.minOrderAmount != null ? `₹${c.minOrderAmount}` : "—"}</td>
                    <td className="px-4 py-3 text-muted">
                      {c.timesRedeemed}
                      {c.maxRedemptions != null ? ` / ${c.maxRedemptions}` : ""}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {c.expiresAt ? new Date(c.expiresAt).toLocaleDateString() : "—"}
                    </td>
                    <td className="px-4 py-3 text-muted">{new Date(c.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3">
                      <span className={c.active ? "text-moss" : "text-clay"}>{c.active ? "Active" : "Inactive"}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleToggle(c.id, c.active)}
                        disabled={setActive.isPending}
                        className="text-[11px] uppercase tracking-wide text-muted hover:text-ink border border-line px-3 py-1.5 disabled:opacity-40"
                      >
                        {c.active ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-[11px] text-muted mt-3">
            Coupon terms can't be edited after creation in this version — deactivate a coupon and create a new one if
            terms need to change.
          </p>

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
