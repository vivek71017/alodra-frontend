#!/usr/bin/env node
/**
 * Generates public/sitemap.xml by fetching live categories and products from the API.
 *
 * This is a Vite SPA with no server-side rendering, so a sitemap can't be generated
 * per-request the way it could in a Next.js app — this script runs BEFORE `vite build`
 * (see package.json's "build" script: generate-sitemap runs first, then vite build,
 * which copies everything in public/ — including the sitemap.xml and robots.txt this
 * writes — into the build output). It needs a REACHABLE backend to fetch the live
 * catalog; see the non-blocking-failure note in main().catch below for what happens
 * when the backend isn't reachable at build time.
 *
 * Usage: node scripts/generate-sitemap.mjs
 * Env:   API_URL (defaults to http://localhost:8080)
 *        SITE_URL (defaults to https://alodra.example.com)
 */

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const API_URL = process.env.API_URL || "http://localhost:8080";
const SITE_URL = process.env.SITE_URL || "https://alodra.example.com";

const STATIC_ROUTES = [
  { path: "/", priority: "1.0", changefreq: "daily" },
  { path: "/shop", priority: "0.9", changefreq: "daily" },
  { path: "/about", priority: "0.5", changefreq: "monthly" },
  { path: "/contact", priority: "0.4", changefreq: "monthly" },
  { path: "/faq", priority: "0.4", changefreq: "monthly" },
  { path: "/blog", priority: "0.5", changefreq: "weekly" },
  { path: "/track-order", priority: "0.3", changefreq: "yearly" },
  { path: "/privacy-policy", priority: "0.2", changefreq: "yearly" },
  { path: "/terms", priority: "0.2", changefreq: "yearly" },
  { path: "/refund-policy", priority: "0.2", changefreq: "yearly" },
  { path: "/shipping-policy", priority: "0.2", changefreq: "yearly" },
];

async function fetchAllProducts() {
  const products = [];
  let page = 0;
  // Loop pages until the API returns a page marked "last" — avoids hardcoding a page count.
  while (true) {
    const res = await fetch(`${API_URL}/api/v1/products?page=${page}&size=100`);
    if (!res.ok) throw new Error(`Failed to fetch products page ${page}: ${res.status}`);
    const data = await res.json();
    products.push(...data.content);
    if (data.last !== false || data.content.length === 0) break;
    page += 1;
  }
  return products;
}

async function fetchCategories() {
  const res = await fetch(`${API_URL}/api/v1/categories`);
  if (!res.ok) throw new Error(`Failed to fetch categories: ${res.status}`);
  return res.json();
}

function urlEntry(path, { priority = "0.5", changefreq = "weekly" } = {}) {
  return `  <url>\n    <loc>${SITE_URL}${path}</loc>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
}

/**
 * robots.txt's Sitemap: line has to point at the same real domain as the sitemap
 * itself — regenerating it here from the same SITE_URL keeps the two from drifting
 * apart, instead of robots.txt being hand-maintained separately and going stale (it
 * previously hardcoded https://alodra.example.com regardless of SITE_URL).
 */
function writeRobotsTxt(outDir) {
  const robots = `User-agent: *
Allow: /
Disallow: /account/
Disallow: /checkout
Disallow: /admin/
Disallow: /login
Disallow: /register
Disallow: /verify-email
Disallow: /forgot-password
Disallow: /reset-password

Sitemap: ${SITE_URL}/sitemap.xml
`;
  writeFileSync(join(outDir, "robots.txt"), robots, "utf-8");
}

async function main() {
  console.log(`Fetching catalog from ${API_URL}...`);
  const [categories, products] = await Promise.all([fetchCategories(), fetchAllProducts()]);

  const entries = [
    ...STATIC_ROUTES.map((r) => urlEntry(r.path, r)),
    ...categories.map((c) => urlEntry(`/shop?category=${c.slug}`, { priority: "0.7", changefreq: "weekly" })),
    ...products.map((p) => urlEntry(`/product/${p.slug}`, { priority: "0.8", changefreq: "weekly" })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join("\n")}\n</urlset>\n`;

  const outPath = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "sitemap.xml");
  const outDir = dirname(outPath);
  writeFileSync(outPath, xml, "utf-8");
  writeRobotsTxt(outDir);
  console.log(`Wrote ${entries.length} URLs to ${outPath}`);
  console.log(`Wrote ${join(outDir, "robots.txt")} with Sitemap: ${SITE_URL}/sitemap.xml`);
}

main().catch((err) => {
  console.error("Sitemap generation failed:", err.message);
  console.error("This does not need to block a deploy — sitemap.xml/robots.txt just won't be updated this run.");
  // Deliberately exit 0, not 1 — this runs as part of `npm run build` (see package.json),
  // and a missing/unreachable backend at build time (CI without network access, local
  // build before `docker compose up`) should not fail the whole app build over a
  // sitemap. The two console.error lines above are what surface the problem.
  process.exit(0);
});
