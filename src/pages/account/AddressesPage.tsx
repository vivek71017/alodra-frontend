import { useState } from "react";
import { Pencil, Trash2, Plus, Star } from "lucide-react";
import { useAddresses, useCreateAddress, useUpdateAddress, useDeleteAddress, type AddressInput } from "../../hooks/useAddresses";
import { useToast } from "../../store/ToastContext";
import type { Address } from "../../types";

const EMPTY: AddressInput = {
  label: "",
  recipientName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "IN",
  isDefault: false,
};

function AddressForm({ existing, onClose }: { existing: Address | null; onClose: () => void }) {
  const [form, setForm] = useState<AddressInput>(
    existing
      ? { ...existing }
      : EMPTY
  );
  const create = useCreateAddress();
  const update = useUpdateAddress();
  const { showToast } = useToast();

  const set = <K extends keyof AddressInput>(key: K, value: AddressInput[K]) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (existing) {
        await update.mutateAsync({ id: existing.id, input: form });
      } else {
        await create.mutateAsync(form);
      }
      showToast("Address saved", "success");
      onClose();
    } catch (err: any) {
      showToast(err?.response?.data?.error ?? "Could not save address", "error");
    }
  };

  const pending = create.isPending || update.isPending;

  return (
    <form onSubmit={submit} className="border border-line bg-surface p-5 flex flex-col gap-3 mb-6">
      <input placeholder="Label (e.g. Home, Work)" value={form.label ?? ""} onChange={(e) => set("label", e.target.value)} className="border border-line px-3 py-2.5 bg-bg text-[13px]" />
      <input required placeholder="Recipient name" value={form.recipientName} onChange={(e) => set("recipientName", e.target.value)} className="border border-line px-3 py-2.5 bg-bg text-[13px]" />
      <input required placeholder="Phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} className="border border-line px-3 py-2.5 bg-bg text-[13px]" />
      <input required placeholder="Address line 1" value={form.line1} onChange={(e) => set("line1", e.target.value)} className="border border-line px-3 py-2.5 bg-bg text-[13px]" />
      <input placeholder="Address line 2" value={form.line2 ?? ""} onChange={(e) => set("line2", e.target.value)} className="border border-line px-3 py-2.5 bg-bg text-[13px]" />
      <div className="grid grid-cols-2 gap-3">
        <input required placeholder="City" value={form.city} onChange={(e) => set("city", e.target.value)} className="border border-line px-3 py-2.5 bg-bg text-[13px]" />
        <input required placeholder="State" value={form.state} onChange={(e) => set("state", e.target.value)} className="border border-line px-3 py-2.5 bg-bg text-[13px]" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <input required placeholder="Postal code" value={form.postalCode} onChange={(e) => set("postalCode", e.target.value)} className="border border-line px-3 py-2.5 bg-bg text-[13px]" />
        <input required maxLength={2} placeholder="Country (ISO-2)" value={form.country} onChange={(e) => set("country", e.target.value.toUpperCase())} className="border border-line px-3 py-2.5 bg-bg text-[13px] uppercase" />
      </div>
      <label className="flex items-center gap-2 text-[13px]">
        <input type="checkbox" checked={form.isDefault} onChange={(e) => set("isDefault", e.target.checked)} />
        Set as default address
      </label>
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className="bg-ink text-surface px-5 py-2.5 text-[12px] uppercase tracking-wide hover:bg-moss transition-colors disabled:opacity-40">
          {pending ? "Saving..." : "Save address"}
        </button>
        <button type="button" onClick={onClose} className="px-5 py-2.5 text-[12px] uppercase tracking-wide text-muted hover:text-ink">
          Cancel
        </button>
      </div>
    </form>
  );
}

export function AddressesPage() {
  const { data: addresses, isLoading } = useAddresses();
  const deleteAddress = useDeleteAddress();
  const { showToast } = useToast();
  const [editing, setEditing] = useState<Address | null | "new">(null);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl">Addresses</h1>
        {editing === null && (
          <button
            onClick={() => setEditing("new")}
            className="flex items-center gap-1.5 bg-ink text-surface px-4 py-2 text-[13px] uppercase tracking-wide hover:bg-moss transition-colors"
          >
            <Plus size={14} /> Add address
          </button>
        )}
      </div>

      {editing !== null && (
        <AddressForm existing={editing === "new" ? null : editing} onClose={() => setEditing(null)} />
      )}

      {isLoading && <p className="text-muted">Loading...</p>}
      {!isLoading && (addresses?.length ?? 0) === 0 && editing === null && (
        <p className="text-muted text-[13px]">No saved addresses yet.</p>
      )}

      <div className="flex flex-col gap-3">
        {addresses?.map((a) => (
          <div key={a.id} className="border border-line bg-surface p-4 flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <p className="text-[13px] font-medium">{a.label || "Address"}</p>
                {a.isDefault && (
                  <span className="flex items-center gap-1 text-[10px] uppercase tracking-wide text-clay">
                    <Star size={10} className="fill-clay" /> Default
                  </span>
                )}
              </div>
              <p className="text-[13px] text-muted">{a.recipientName} · {a.phone}</p>
              <p className="text-[13px] text-muted">
                {a.line1}{a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} {a.postalCode}, {a.country}
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0 ml-3">
              <button onClick={() => setEditing(a)} className="text-muted hover:text-ink" aria-label="Edit address">
                <Pencil size={14} />
              </button>
              <button
                onClick={() => deleteAddress.mutate(a.id, { onSuccess: () => showToast("Address removed") })}
                className="text-muted hover:text-ink"
                aria-label="Delete address"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
