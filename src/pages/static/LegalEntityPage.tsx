// ============================================================================
// TEST / PLACEHOLDER VALUES — CHANGE BEFORE LAUNCH.
// Every field below is a dummy value so the legal pages render as real, readable
// documents instead of empty templates. None of this is your real company info yet.
// Edit this one file and every legal page below picks up the change automatically.
// Get the actual policy text reviewed by a lawyer before publishing any of it live —
// this is placeholder structure/content, not legal advice.
// ============================================================================
export const LEGAL_ENTITY = {
  companyName: "Alodra Skincare Private Limited", // CHANGE BEFORE LAUNCH — real registered name
  registeredAddress: "123 Test Street, Andheri East, Mumbai, Maharashtra 400069, India", // CHANGE BEFORE LAUNCH
  contactEmail: "legal@alodra.test", // CHANGE BEFORE LAUNCH — real inbox you monitor
  supportEmail: "support@alodra.test", // CHANGE BEFORE LAUNCH
  grievanceOfficerName: "Jane Doe", // CHANGE BEFORE LAUNCH — required under India's IT Rules 2021 for e-commerce
  grievanceOfficerEmail: "grievance@alodra.test", // CHANGE BEFORE LAUNCH
  effectiveDate: "1 January 2026", // CHANGE BEFORE LAUNCH — date you actually publish this
  governingLawCity: "Mumbai, Maharashtra", // CHANGE BEFORE LAUNCH — your actual jurisdiction
};

export function LegalFooterNote() {
  return (
    <p className="text-[12px] text-muted border-t border-line pt-4 mt-6">
      {LEGAL_ENTITY.companyName}, {LEGAL_ENTITY.registeredAddress}. Grievance Officer:{" "}
      {LEGAL_ENTITY.grievanceOfficerName} ({LEGAL_ENTITY.grievanceOfficerEmail}). Effective{" "}
      {LEGAL_ENTITY.effectiveDate}. Governed by the laws of India, courts at{" "}
      {LEGAL_ENTITY.governingLawCity} only.
    </p>
  );
}
