import { useState } from "react";

interface ProductImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  placeholderSize?: number;
}

/**
 * Renders the product image, or the existing bottle placeholder glyph if there's no
 * imageUrl at all OR the URL fails to load (deleted S3 object, network hiccup, bad
 * URL). Previously every page with a product image (ProductCard, ProductDetailPage,
 * WishlistPage) only handled the "no imageUrl" case — a broken URL rendered the
 * browser's broken-image icon with no fallback. This is the one place that logic lives
 * now, instead of three separate copies.
 */
export function ProductImage({ src, alt, className, placeholderSize = 60 }: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const height = placeholderSize * (106 / 60);
    return (
      <svg width={placeholderSize} height={height} viewBox="0 0 72 128" aria-label={alt}>
        <rect x="14" y="28" width="44" height="92" rx="6" fill="#F1F0E9" stroke="#1C201A" strokeWidth="1.2" />
        <rect x="22" y="4" width="28" height="26" rx="3" fill="#57614A" />
      </svg>
    );
  }

  return <img src={src} alt={alt} className={className} onError={() => setFailed(true)} />;
}
