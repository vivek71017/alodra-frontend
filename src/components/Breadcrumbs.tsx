import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { Helmet } from "react-helmet-async";

export interface Crumb {
  label: string;
  to?: string; // omit for the current (last) page
}

const SITE_URL = import.meta.env.VITE_SITE_URL || "https://alodra.example.com";

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", item: SITE_URL }, ...items.map((c) => ({ name: c.label, item: c.to ? `${SITE_URL}${c.to}` : undefined }))]
      .map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: item.item })),
  };

  return (
    <nav aria-label="Breadcrumb" className="max-w-6xl mx-auto px-5 pt-5 text-[12px] text-muted flex items-center gap-1.5 flex-wrap">
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>
      <Link to="/" className="hover:text-ink transition-colors">
        Home
      </Link>
      {items.map((c, i) => (
        <span key={i} className="flex items-center gap-1.5">
          <ChevronRight size={11} />
          {c.to ? (
            <Link to={c.to} className="hover:text-ink transition-colors">
              {c.label}
            </Link>
          ) : (
            <span className="text-ink">{c.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
