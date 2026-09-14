import { StaticPage } from "./StaticPage";

export function ShippingPolicyPage() {
  return (
    <StaticPage
      title="Shipping Policy"
      description="Learn about Alodra's domestic delivery coverage, shipping methods, charges, and estimated delivery timelines."
    >
      <div className="max-w-3xl space-y-10 text-ink">
        <section>
          <h2 className="text-lg font-semibold text-ink">
            Domestic Delivery
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            Alodra delivers across states and union territories within India
            only. International shipping is currently not available. Delivery
            depends on pin code serviceability.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            Shipping Methods
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            Orders are shipped through reliable logistics partners. Available
            methods may include standard delivery and express delivery where
            available, depending on location.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            Shipping Charges
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            Shipping charges, if applicable, are displayed at checkout before
            payment confirmation.
          </p>

          <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px] leading-7 text-ink">
            <li>Free shipping on selected orders</li>
            <li>Fixed shipping charges</li>
            <li>Location-based shipping charges</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            Estimated Delivery Time
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            Orders are usually processed and dispatched within 1–3 working days
            after payment confirmation.
          </p>

          <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px] leading-7 text-ink">
            <li>
              <span className="font-medium">Metro cities:</span>{" "}
              approximately 2–5 business days
            </li>
            <li>
              <span className="font-medium">Other cities and towns:</span>{" "}
              approximately 3–7 business days
            </li>
            <li>
              <span className="font-medium">Remote locations:</span>{" "}
              approximately 5–10 business days
            </li>
          </ul>

          <p className="mt-4 text-[15px] leading-7 text-ink">
            Delivery timelines are estimates and may vary due to weather,
            transport delays, public holidays, or other unforeseen events.
          </p>
        </section>
      </div>
    </StaticPage>
  );
}