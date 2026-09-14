import { StaticPage } from "./StaticPage";

export function PrivacyPolicyPage() {
  return (
    <StaticPage
      title="Privacy Policy"
      description="Learn how Alodra collects, uses, protects, and manages customer information."
    >
      <div className="max-w-3xl space-y-10 text-ink">
        <p className="text-[15px] leading-7 text-ink">
          Alodra ("Company") respects customer privacy and protects personal
          information collected through the Alodra website.
        </p>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            Information We Collect
          </h2>

          <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px] leading-7 text-ink">
            <li>Name, mobile number, and email address</li>
            <li>Delivery and billing information</li>
            <li>Order and transaction details</li>
            <li>
              Technical data such as IP address, browser, device, and usage
              information
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            Use of Information
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            Information is used for order processing, payment verification,
            communication, customer support, and service improvement.
            Promotional communications may be sent, and users may opt out of
            receiving such communications.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            Protection of Information
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            The company uses reasonable technical and organizational safeguards
            to protect customer information. Secure and encrypted transmission
            is used where applicable. Full debit or credit card details are not
            stored by the company.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            Sharing of Information
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            Information may be shared with logistics, payment, and technology
            providers as needed to deliver services. Information is not sold or
            rented to unauthorized third parties.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            Cookies
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            Cookies may be used to remember preferences, improve website
            performance, and understand usage. Disabling cookies may affect
            certain website features.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            Customer Rights
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            Customers may request access to, correction of, or deletion of
            their personal information where legally permissible.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            Contact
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