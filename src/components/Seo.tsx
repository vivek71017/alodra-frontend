import { Helmet } from "react-helmet-async";

interface SeoProps {
  title: string;
  description: string;
  path: string; // e.g. "/shop" or "/product/niacinamide-lotion" — used to build the canonical URL
  image?: string;
  jsonLd?: object;
  noindex?: boolean;
}

const SITE_NAME = "Alodra";
const FALLBACK_SITE_URL = "https://alodra.example.com";
const SITE_URL = import.meta.env.VITE_SITE_URL || FALLBACK_SITE_URL;

if (SITE_URL === FALLBACK_SITE_URL && import.meta.env.PROD) {
  // A placeholder canonical/OG domain shipping to production is a real, easy-to-miss
  // bug (wrong canonical URLs, broken social share links) — surface it loudly in the
  // built app's console instead of only in a README someone may not read before
  // deploying. VITE_SITE_URL is a build-time env var (see .env.example), so this can't
  // be fixed at runtime — it's a signal to redeploy with it set.
  // eslint-disable-next-line no-console
  console.error(
    "[Alodra] VITE_SITE_URL is not set — falling back to the placeholder domain " +
      `"${FALLBACK_SITE_URL}" for canonical URLs and Open Graph tags. Set VITE_SITE_URL ` +
      "to your real production domain and rebuild."
  );
}

const DEFAULT_IMAGE = `${SITE_URL}/og-default.jpg`;

export function Seo({ title, description, path, image, jsonLd, noindex }: SeoProps) {
  const fullTitle = `${title} | ${SITE_NAME}`;
  const url = `${SITE_URL}${path}`;
  const ogImage = image ?? DEFAULT_IMAGE;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {noindex && <meta name="robots" content="noindex, nofollow" />}

      {/* Open Graph */}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={ogImage} />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    </Helmet>
  );
}
