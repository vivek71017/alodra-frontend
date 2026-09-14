import { StaticPage } from "./StaticPage";

export function TermsPage() {
  return (
    <StaticPage
      title="Terms & Conditions"
      description="Please review the terms governing the use of the Alodra website and purchases made through it."
    >
      <div className="max-w-3xl space-y-10 text-ink">
        <p className="text-[15px] leading-7 text-ink">
          These Terms & Conditions govern the use of this website and purchases
          made through it. By accessing the website or placing an order, you
          agree to be bound by these terms.
        </p>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            1. Company Details
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            This website is operated by ALODRA PRIVATE LIMITED and its Alodra
            brand. The company may update, revise, or modify these terms at any
            time without prior notice.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            2. Eligibility to Use
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            You must be legally capable of entering into a binding contract
            under applicable Indian law to place an order on this website.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            3. Product Information
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            Product images, colors, and packaging are shown for representation
            and may vary slightly from actual delivered products due to screen
            settings or batch updates.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            4. Pricing and Payments
          </h2>

          <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px] leading-7 text-ink">
            <li>All prices are displayed in INR.</li>
            <li>
              Applicable taxes and shipping charges are shown at checkout.
            </li>
            <li>
              Orders are confirmed only after successful payment authorization.
            </li>
            <li>Cash on Delivery (COD) is currently not available.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            5. Order Acceptance and Cancellation
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            Once an order is placed and confirmed, cancellation is not
            accepted. The company reserves the right to reject or cancel
            orders in exceptional cases such as inventory unavailability,
            pricing errors, or payment verification issues.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            6. Shipping and Delivery
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            Delivery is available within India only and depends on
            serviceability of the delivery pin code. Estimated timelines are
            indicative and may vary due to logistics, weather, public
            holidays, or other unforeseen circumstances.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            7. Replacement and Refunds
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            No refund is provided after order processing. Replacement is
            considered only for defective, damaged, or materially incorrect
            products, subject to applicable policy timelines and verification
            requirements.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            8. User Responsibilities
          </h2>

          <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px] leading-7 text-ink">
            <li>Provide accurate and complete information at checkout.</li>
            <li>
              Do not misuse the website or attempt unauthorized access.
            </li>
            <li>
              Do not reproduce, copy, or commercially exploit site content
              without written permission.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            9. Privacy
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            Personal information is collected and processed as described in
            the Privacy Policy. By using this website, you consent to such
            collection and use.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            10. Limitation of Liability
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            To the extent permitted by law, the company is not liable for
            indirect, incidental, or consequential losses arising from the use
            of this website, delays in delivery, or third-party service
            failures.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            11. Governing Law and Jurisdiction
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            These terms are governed by the laws of India. Courts at Mumbai,
            Maharashtra shall have exclusive jurisdiction over disputes
            arising from website use or purchases.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            12. Contact
          </h2>

          <div className="mt-4 space-y-1 text-[15px] leading-7 text-ink">
            <p className="font-medium">ALODRA PRIVATE LIMITED</p>

            <p>
              123 Business Park, Ahmedabad, Gujarat - 380001, India
            </p>

            <p>
              Email:{" "}
              <a
                href="mailto:support@alodra.test"
                className="underline underline-offset-4 hover:opacity-70"
              >
                support@alodra.test
              </a>
            </p>

            <p>
              Phone:{" "}
              <a
                href="tel:+919999999999"
                className="underline underline-offset-4 hover:opacity-70"
              >
                +91 99999 99999
              </a>
            </p>
          </div>
        </section>
      </div>
    </StaticPage>
  );
}