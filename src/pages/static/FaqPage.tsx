import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "Why only one active ingredient per product?",
    a: "So the dose that matters is never diluted by five other 'hero' ingredients competing in the same bottle — and so you know exactly what you're reacting to if your skin doesn't like something.",
  },
  {
    q: "How do I know what percentage is right for me?",
    a: "Each product page lists the active and its percentage. If you're new to an active (like retinoids or high-percentage acids), start with the lower-strength option in that category and patch-test first.",
  },
  {
    q: "Can I track my order without an account?",
    a: "Yes — use the Track Order page with your order id and the phone number you used at checkout.",
  },
  {
    q: "What payment methods are supported?",
    a: "UPI, cards, netbanking, and wallets, all via Razorpay.",
  },
  {
    q: "What's your return policy on opened products?",
    a: "For hygiene reasons, opened skincare can only be returned if it arrived faulty or damaged — see the Refund Policy page for details.",
  },
];

export function FaqPage() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="max-w-2xl mx-auto px-5 py-14">
      <h1 className="font-display text-3xl mb-8">Frequently asked questions</h1>
      <div className="flex flex-col">
        {FAQS.map((item, i) => (
          <div key={i} className="border-b border-line">
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="w-full flex items-center justify-between py-4 text-left"
            >
              <span className="text-[14px] font-medium">{item.q}</span>
              <ChevronDown size={16} className={`transition-transform ${open === i ? "rotate-180" : ""}`} />
            </button>
            {open === i && <p className="text-[13px] text-muted leading-relaxed pb-4">{item.a}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
