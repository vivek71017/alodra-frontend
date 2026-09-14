import { useEffect, useState } from "react";
import { useAdminSettings, useSetSetting } from "../../hooks/useAdmin";
import { useToast } from "../../store/ToastContext";

type Category = "brand" | "contact" | "homepage" | "shipping" | "tax" | "payment" | "inventory" | "auth";

const LABELS: Record<string, string> = {
  "brand.name": "Brand name",
  "brand.tagline": "Tagline",
  "brand.description": "Brand description",
  "brand.logo_url": "Logo URL",
  "brand.social_instagram": "Instagram URL",
  "brand.social_facebook": "Facebook URL",
  "brand.social_pinterest": "Pinterest URL",
  "contact.support_email": "Support email",
  "contact.support_phone": "Support phone",
  "contact.address": "Business address",
  "contact.hours": "Support hours",
  "homepage.promo_message": "Homepage promo message",
  "homepage.new_arrival_days": "\"New\" badge threshold (days since a product was added)",
  "tax.gst_percent": "GST percent (informational — prices are tax-inclusive, see below)",
  "tax.inclusive_pricing": "Prices are tax-inclusive (true/false)",
  "shipping.flat_rate": "Flat shipping rate (₹) — charged when subtotal is below the free threshold",
  "shipping.free_above": "Free shipping above this subtotal (₹)",
  "payment.razorpay_enabled": "Razorpay enabled (true/false)",
  "inventory.low_stock_threshold": "Low-stock threshold — products at or below this stock count as low",
  "auth.google_enabled": "Google Sign-In",
  "auth.email_password_enabled": "Email + Password",
  "auth.email_otp_enabled": "Email OTP",
  "auth.phone_otp_enabled": "Phone / SMS OTP",
};

const HELP_TEXT: Record<string, string> = {
  "brand.name": "Shown in the header, footer, and page titles across the storefront.",
  "brand.logo_url": "Leave blank to use the text wordmark instead of an image.",
  "homepage.promo_message": "Optional banner line on the homepage. Leave blank to hide it.",
  "homepage.new_arrival_days": "A product shows a \"New\" badge for this many days after creation. Default 30.",
  "shipping.free_above": "Also shown to shoppers as a \"free shipping over ₹X\" note where applicable.",
};

// Phase 8: the four auth.*_enabled keys render as checkboxes rather than free-text
// inputs — matches how the settings page was specced (checkbox list + Save), without
// changing the input style of any other, unrelated category's keys.
const CHECKBOX_KEYS = new Set([
  "auth.google_enabled",
  "auth.email_password_enabled",
  "auth.email_otp_enabled",
  "auth.phone_otp_enabled",
]);

const TEXTAREA_KEYS = new Set(["brand.description", "homepage.promo_message"]);

function SettingsGroup({ category, note }: { category: Category; note?: string }) {
  const { data, isLoading } = useAdminSettings(category);
  const setSetting = useSetSetting();
  const { showToast } = useToast();
  const [values, setValues] = useState<Record<string, string>>({});
  const [savedKey, setSavedKey] = useState<string | null>(null);

  useEffect(() => {
    if (data) setValues(data);
  }, [data]);

  const save = async (key: string, value: string) => {
    try {
      await setSetting.mutateAsync({ key, value });
      setSavedKey(key);
      setTimeout(() => setSavedKey((k) => (k === key ? null : k)), 2000);
    } catch (err: any) {
      showToast(err?.response?.data?.error ?? "Could not save", "error");
    }
  };

  if (isLoading) return <p className="text-muted text-[13px]">Loading...</p>;

  return (
    <div className="flex flex-col gap-4">
      {Object.keys(values).map((key) =>
        CHECKBOX_KEYS.has(key) ? (
          <label key={key} className="flex items-center gap-3 text-[13px]">
            <input
              type="checkbox"
              checked={values[key] === "true"}
              onChange={(e) => {
                const next = e.target.checked ? "true" : "false";
                setValues((v) => ({ ...v, [key]: next }));
                save(key, next);
              }}
              disabled={setSetting.isPending}
              className="h-4 w-4"
            />
            {LABELS[key] ?? key}
          </label>
        ) : (
          <div key={key} className="flex flex-col gap-1.5">
            <label className="text-[12px] uppercase tracking-wide text-muted">{LABELS[key] ?? key}</label>
            <div className="flex items-center gap-3">
              {TEXTAREA_KEYS.has(key) ? (
                <textarea
                  value={values[key] ?? ""}
                  onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
                  rows={2}
                  className="border border-line px-3 py-2 bg-bg text-[13px] flex-1 resize-none"
                />
              ) : (
                <input
                  value={values[key] ?? ""}
                  onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))}
                  className="border border-line px-3 py-2 bg-bg text-[13px] flex-1"
                />
              )}
              <button
                onClick={() => save(key, values[key])}
                disabled={setSetting.isPending}
                className="text-[11px] uppercase tracking-wide border border-line px-3 py-2 hover:border-ink transition-colors disabled:opacity-40 shrink-0"
              >
                {savedKey === key ? "Saved ✓" : "Save"}
              </button>
            </div>
            {HELP_TEXT[key] && <p className="text-[11px] text-muted">{HELP_TEXT[key]}</p>}
          </div>
        )
      )}
      {note && <p className="text-[12px] text-muted mt-2 pt-4 border-t border-line">{note}</p>}
    </div>
  );
}

const TABS: { id: Category; label: string; note?: string }[] = [
  { id: "brand", label: "Brand" },
  { id: "contact", label: "Contact" },
  { id: "homepage", label: "Homepage" },
  {
    id: "shipping",
    label: "Shipping",
    note: "Read live at checkout — flat rate below the free-shipping threshold, free above it.",
  },
  {
    id: "tax",
    label: "Tax",
    note: "Currently just a policy flag — GST is assumed already included in each product's price, so nothing here changes checkout math for tax specifically.",
  },
  { id: "payment", label: "Payments" },
  {
    id: "inventory",
    label: "Inventory",
    note: "The low-stock threshold is read live by both the Inventory page and the dashboard's low-stock panel.",
  },
  {
    id: "auth",
    label: "Authentication",
    note: "Enforced by the backend on every login/register/OTP endpoint, not just hidden here — disabling a method takes effect immediately for both the login page and the API itself.",
  },
];

export function AdminSettingsPage() {
  const [active, setActive] = useState<Category>("brand");
  const activeTab = TABS.find((t) => t.id === active)!;

  return (
    <div>
      <h1 className="font-display text-3xl mb-6">Settings</h1>

      <div className="flex gap-1 overflow-x-auto border-b border-line mb-6 -mx-1 px-1">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActive(tab.id)}
            className={`px-4 py-2.5 text-[13px] uppercase tracking-wide whitespace-nowrap border-b-2 transition-colors ${
              active === tab.id ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="border border-line bg-surface p-5">
        <SettingsGroup category={activeTab.id} note={activeTab.note} />
      </div>
    </div>
  );
}
