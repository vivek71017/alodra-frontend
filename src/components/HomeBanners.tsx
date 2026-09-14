import { useState } from "react";
import { Link } from "react-router-dom";
import { useBanners, type PublicBanner } from "../hooks/useBanners";

function BannerSlide({ banner }: { banner: PublicBanner }) {
  const [failed, setFailed] = useState(false);
  // A banner whose image fails to load (deleted S3 object, bad URL) collapses out of
  // the strip instead of showing a broken-image icon — an image-less banner isn't a
  // useful banner, so this is the graceful-failure equivalent of just not rendering it.
  if (failed) return null;

  const content = (
    <div className="relative shrink-0 w-[85vw] sm:w-[420px] h-56 sm:h-64 overflow-hidden bg-surface border border-line">
      <img src={banner.imageUrl} alt={banner.title} className="h-full w-full object-cover" onError={() => setFailed(true)} />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent flex flex-col justify-end p-5">
        <h3 className="font-display text-xl text-white">{banner.title}</h3>
        {banner.subtitle && <p className="text-[13px] text-white/85 mt-1">{banner.subtitle}</p>}
      </div>
    </div>
  );

  return banner.linkUrl ? (
    <Link to={banner.linkUrl} className="block">
      {content}
    </Link>
  ) : (
    content
  );
}

/**
 * Connects the existing banner system (GET /api/v1/banners — already active-only,
 * imageUrl-not-null, displayOrder-sorted server-side, see BannerController/
 * BannerRepository) to the homepage, which previously never called it at all. Renders
 * nothing at all if there are zero eligible banners (graceful empty state) rather than
 * leaving a placeholder gap.
 */
export function HomeBanners() {
  const { data: banners } = useBanners();

  if (!banners || banners.length === 0) return null;

  return (
    <section className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-5 pt-10">
      <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory">
        {banners.map((b) => (
          <div key={b.id} className="snap-start">
            <BannerSlide banner={b} />
          </div>
        ))}
      </div>
    </section>
  );
}
