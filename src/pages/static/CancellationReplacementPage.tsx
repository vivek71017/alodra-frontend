import { StaticPage } from "./StaticPage";

export function CancellationReplacementPage() {
  return (
    <StaticPage
      title="Cancellation & Replacement Policy"
      description="Please review Alodra's cancellation, refund, and replacement terms before placing an order."
    >
      <div className="max-w-3xl space-y-10 text-ink">
        <p className="text-[15px] leading-7 text-ink">
          This policy governs orders placed through this website. By placing
          an order, the customer agrees to these terms.
        </p>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            1. No Cancellation Policy
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            Once an order is placed and confirmed, cancellation requests are
            not accepted. Customers should review product details, quantity,
            and address carefully before placing an order.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            2. No Refund Policy
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            No refunds are provided after order processing. Refunds may be
            considered only in exceptional cases where the company cannot
            fulfil the order.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            3. Replacement Policy (Defective Products Only)
          </h2>

          <p className="mt-3 text-[15px] leading-7 text-ink">
            Replacement is allowed only for defective, damaged, or materially
            different products. Requests must be raised within 48 hours of
            delivery with supporting proof.
          </p>

          <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px] leading-7 text-ink">
            <li>Photo/video of the damaged or defective product</li>
            <li>Photo of the product packaging</li>
            <li>Shipping label or invoice</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            4. Non-Eligible Cases
          </h2>

          <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px] leading-7 text-ink">
            <li>Change of mind</li>
            <li>Product not suitable for personal preference</li>
            <li>
              Minor packaging damage that does not affect product quality
            </li>
            <li>Improper handling or storage by the customer</li>
            <li>Requests raised after the allowed time window</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-ink">
            5. Contact for Replacement Requests
          </h2>

          <div className="mt-4 space-y-1 text-[15px] leading-7 text-ink">
            <p className="font-medium">ALODRA PRIVATE LIMITED</p>
            <p>123 Business Park, Ahmedabad, Gujarat - 380001, India</p>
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