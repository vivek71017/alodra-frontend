import { useState } from "react";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { StaticPage } from "./StaticPage";
import { api } from "../../lib/api";
import { useToast } from "../../store/ToastContext";

export function ContactPage() {
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await api.post("/api/v1/contact", {
        name,
        email,
        message,
      });

      showToast(
        "Message sent — we'll get back to you soon",
        "success"
      );

      setName("");
      setEmail("");
      setMessage("");
    } catch (err: any) {
      showToast(
        err?.response?.data?.error ??
          "Could not send your message",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StaticPage
      title="Contact Us"
      description="Have a question about an Alodra product, order, or anything else? We're here to help."
    >
      <div className="space-y-10">

        {/* Intro */}
        <div className="max-w-2xl">
          <p className="text-muted leading-7">
            Whether you have a question about our products, your
            order, shipping, or anything else, feel free to reach
            out. Our team will be happy to assist you.
          </p>
        </div>

        {/* Contact Details */}
        <section className="grid gap-4 sm:grid-cols-2">

          {/* Email */}
          <div className="border border-line bg-surface p-6">
            <Mail
              size={20}
              strokeWidth={1.5}
              className="mb-4 text-moss"
            />

            <p className="text-xs uppercase tracking-[0.18em] text-muted">
              Email
            </p>

            {/* TEST VALUE */}
            <a
              href="mailto:support@alodra.test"
              className="mt-2 block text-sm text-ink hover:text-moss transition-colors"
            >
              support@alodra.test
            </a>
          </div>

          {/* Phone */}
          <div className="border border-line bg-surface p-6">
            <Phone
              size={20}
              strokeWidth={1.5}
              className="mb-4 text-moss"
            />

            <p className="text-xs uppercase tracking-[0.18em] text-muted">
              Phone
            </p>

            {/* TEST VALUE */}
            <a
              href="tel:+919999999999"
              className="mt-2 block text-sm text-ink hover:text-moss transition-colors"
            >
              +91 99999 99999
            </a>
          </div>

          {/* Address */}
          <div className="border border-line bg-surface p-6">
            <MapPin
              size={20}
              strokeWidth={1.5}
              className="mb-4 text-moss"
            />

            <p className="text-xs uppercase tracking-[0.18em] text-muted">
              Registered Office
            </p>

            {/* TEST VALUE */}
            <p className="mt-2 text-sm leading-6 text-ink">
              ALODRA PRIVATE LIMITED
              <br />
              123 Business Park,
              <br />
              Ahmedabad, Gujarat - 380001
              <br />
              India
            </p>
          </div>

          {/* Support Hours */}
          <div className="border border-line bg-surface p-6">
            <Clock
              size={20}
              strokeWidth={1.5}
              className="mb-4 text-moss"
            />

            <p className="text-xs uppercase tracking-[0.18em] text-muted">
              Support Hours
            </p>

            {/* TEST VALUE */}
            <p className="mt-2 text-sm leading-6 text-ink">
              Monday – Saturday
              <br />
              10:00 AM – 6:00 PM
              <br />
              IST
            </p>
          </div>

        </section>

        {/* Contact Form */}
        <section className="border-t border-line pt-10">
          <div className="max-w-2xl">
            <h2 className="text-xl font-medium text-ink">
              Send us a message
            </h2>

            <p className="mt-2 text-sm leading-6 text-muted">
              Fill in the form below and our team will get back to
              you as soon as possible.
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-6 flex flex-col gap-4"
            >
              <input
                required
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-line bg-surface px-4 py-3 text-[14px] text-ink outline-none transition-colors placeholder:text-muted focus:border-moss"
              />

              <input
                required
                type="email"
                placeholder="Your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-line bg-surface px-4 py-3 text-[14px] text-ink outline-none transition-colors placeholder:text-muted focus:border-moss"
              />

              <textarea
                required
                placeholder="How can we help you?"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={6}
                maxLength={2000}
                className="w-full resize-none border border-line bg-surface px-4 py-3 text-[14px] text-ink outline-none transition-colors placeholder:text-muted focus:border-moss"
              />

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-ink px-6 py-3 text-[13px] uppercase tracking-[0.14em] text-surface transition-colors hover:bg-moss disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
              >
                {submitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>
        </section>

      </div>
    </StaticPage>
  );
}