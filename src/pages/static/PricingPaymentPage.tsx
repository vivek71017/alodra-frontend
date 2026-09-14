import { StaticPage } from "./StaticPage";

export function PricingPaymentPage() {
  return (
    <StaticPage
      title="Pricing & Payment"
      description="Learn how product pricing, taxes, shipping charges, and payments are structured on Alodra."
    >
      <div className="max-w-3xl space-y-10 text-ink">

        <p className="text-[15px] leading-7 text-ink">
          This section explains how prices and payments are structured on this
          website. By placing an order, the customer agrees to these terms.
        </p>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            1. Product Pricing
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            All prices are displayed in Indian Rupees (INR) and apply to sales
            within India only. The company may update pricing without prior
            notice, but the checkout price at order confirmation is final for
            that order.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            2. Price Components
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            The total amount payable may include:
          </p>

          <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px] leading-7 text-ink">
            <li>Product price (MRP or selling price)</li>
            <li>Applicable taxes (if any)</li>
            <li>Shipping charges (if applicable)</li>
            <li>Handling or packaging charges (if applicable)</li>
          </ul>

          <p className="mt-4 text-[15px] leading-7 text-ink">
            A complete breakdown is shown at checkout. No hidden charges are
            added after order confirmation.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            3. Payment Methods
          </h2>

          <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px] leading-7 text-ink">
            <li>Debit Cards</li>
            <li>Credit Cards</li>
            <li>UPI</li>
            <li>Net Banking</li>
            <li>Digital Wallets (where available)</li>
          </ul>

          <p className="mt-4 text-[15px] font-medium leading-7 text-ink">
            Cash on Delivery (COD) is not available.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            4. Payment Authorization
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            Orders are processed only after successful authorization. The
            company is not responsible for failures due to banking network
            issues, gateway errors, insufficient balance, or card
            authorization failure.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            5. Transaction Confirmation
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            After successful payment, order confirmation is sent via email or
            SMS where available.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            6. Taxes
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            Applicable taxes are charged as per Indian law and displayed at
            checkout.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            7. Currency
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            All payments are accepted only in INR. International currency
            transactions are not supported.
          </p>
        </section>

      </div>
    </StaticPage>
  );
}