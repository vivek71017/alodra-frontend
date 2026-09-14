import { StaticPage } from "./StaticPage";
import { LEGAL_ENTITY, LegalFooterNote } from "./LegalEntityPage";

export function RefundPolicyPage() {
  return (
    <StaticPage title="Refund Policy" description="Alodra's policy on damaged items, returns, and refund timing.">
      <p className="text-[12px]">
        Effective {LEGAL_ENTITY.effectiveDate}. Placeholder policy content — adjust the
        windows/conditions to match your actual operations before publishing.
      </p>

      <h2>Damaged or incorrect items</h2>
      <p>
        If your order arrives damaged or incorrect, contact us within 7 days with photos
        to {LEGAL_ENTITY.supportEmail} and we'll arrange a replacement or refund.
      </p>
      <h2>Change of mind</h2>
      <p>
        Unopened, sealed products can be returned within 15 days of delivery for a refund
        to your original payment method. Opened skincare products can't be returned for
        hygiene reasons, unless faulty.
      </p>
      <h2>Refund timing</h2>
      <p>
        Approved refunds are issued to the original payment method via Razorpay
        and typically appear within 5–10 business days, depending on your bank.
      </p>
      <h2>Contact</h2>
      <p>Refund questions: {LEGAL_ENTITY.supportEmail}.</p>

      <LegalFooterNote />
    </StaticPage>
  );
}
