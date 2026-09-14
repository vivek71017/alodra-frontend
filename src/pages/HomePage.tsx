import {
  useEffect,
  useRef,
  useState,
} from "react";
import { Link } from "react-router-dom";
import {
  ChevronRight,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

import { useProductList } from "../hooks/useProducts";
import { usePublicSettings } from "../hooks/usePublicSettings";

import { ProductGridSkeleton } from "../components/ProductCardSkeleton";
import { ErrorState } from "../components/ErrorState";
import { HomeBanners } from "../components/HomeBanners";
import { Seo } from "../components/Seo";
import { HomeProductCard } from "../components/HomeProductCard";

export function HomePage() {
  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useProductList({
    page: 0,
  });

  const { data: settings } = usePublicSettings();

  /* =========================================================
     PRODUCT CAROUSEL
  ========================================================= */

  const carouselRef = useRef<HTMLDivElement>(null);

  const [canScrollLeft, setCanScrollLeft] =
    useState(false);

  const [canScrollRight, setCanScrollRight] =
    useState(false);

  /* =========================================================
     DESCRIBE ALODRA ANIMATION
  ========================================================= */

  const describeSectionRef =
    useRef<HTMLElement>(null);

  const [describeVisible, setDescribeVisible] =
    useState(false);

  /* =========================================================
     CONNECT SECTION ANIMATION
  ========================================================= */

  const connectSectionRef =
    useRef<HTMLElement>(null);

  const [connectVisible, setConnectVisible] =
    useState(false);

  /* =========================================================
     CHECK CAROUSEL POSITION
  ========================================================= */

  const updateCarouselButtons = () => {
    const container = carouselRef.current;

    if (!container) return;

    const maxScrollLeft = Math.max(
      0,
      container.scrollWidth - container.clientWidth
    );

    const currentScrollLeft =
      container.scrollLeft;

    const tolerance = 5;

    const atStart =
      currentScrollLeft <= tolerance;

    const atEnd =
      maxScrollLeft <= tolerance ||
      currentScrollLeft >=
        maxScrollLeft - tolerance;

    setCanScrollLeft(!atStart);
    setCanScrollRight(!atEnd);
  };

  /* =========================================================
     SCROLL ONE PRODUCT AT A TIME
  ========================================================= */

  const scrollCarousel = (
    direction: "left" | "right"
  ) => {
    const container = carouselRef.current;

    if (!container) return;

    const firstCard =
      container.querySelector<HTMLElement>(
        "[data-product-card]"
      );

    if (!firstCard) return;

    const styles =
      window.getComputedStyle(container);

    const gap =
      parseFloat(styles.columnGap) || 20;

    const amount =
      firstCard.offsetWidth + gap;

    const maxScrollLeft = Math.max(
      0,
      container.scrollWidth -
        container.clientWidth
    );

    let targetScroll =
      direction === "right"
        ? container.scrollLeft + amount
        : container.scrollLeft - amount;

    targetScroll = Math.max(
      0,
      Math.min(
        targetScroll,
        maxScrollLeft
      )
    );

    container.scrollTo({
      left: targetScroll,
      behavior: "smooth",
    });
  };

  /* =========================================================
     LISTEN FOR CAROUSEL SCROLL / RESIZE
  ========================================================= */

  useEffect(() => {
    const container = carouselRef.current;

    if (!container) return;

    const update = () => {
      requestAnimationFrame(() => {
        updateCarouselButtons();
      });
    };

    const handleScroll = () => {
      updateCarouselButtons();
    };

    container.addEventListener(
      "scroll",
      handleScroll,
      {
        passive: true,
      }
    );

    window.addEventListener(
      "resize",
      update
    );

    const resizeObserver =
      new ResizeObserver(update);

    resizeObserver.observe(container);

    const firstCard =
      container.querySelector<HTMLElement>(
        "[data-product-card]"
      );

    if (firstCard) {
      resizeObserver.observe(firstCard);
    }

    update();

    const timer1 =
      window.setTimeout(update, 100);

    const timer2 =
      window.setTimeout(update, 500);

    const timer3 =
      window.setTimeout(update, 1000);

    return () => {
      container.removeEventListener(
        "scroll",
        handleScroll
      );

      window.removeEventListener(
        "resize",
        update
      );

      resizeObserver.disconnect();

      window.clearTimeout(timer1);
      window.clearTimeout(timer2);
      window.clearTimeout(timer3);
    };
  }, [data]);

  /* =========================================================
     RECHECK WHEN PRODUCT DATA CHANGES
  ========================================================= */

  useEffect(() => {
    const timer =
      window.setTimeout(() => {
        updateCarouselButtons();
      }, 50);

    return () => {
      window.clearTimeout(timer);
    };
  }, [data]);

  /* =========================================================
     DESCRIBE ALODRA SCROLL ANIMATION

     The section activates once when it enters the viewport.
  ========================================================= */

  useEffect(() => {
    const section =
      describeSectionRef.current;

    if (!section) return;

    const observer =
      new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setDescribeVisible(true);

            observer.disconnect();
          }
        },
        {
          threshold: 0.15,
          rootMargin: "0px 0px -80px 0px",
        }
      );

    observer.observe(section);

    return () => {
      observer.disconnect();
    };
  }, []);

  /* =========================================================
     CONNECT SECTION SCROLL ANIMATION

     Animation starts once when the section enters
     the viewport.
  ========================================================= */

  useEffect(() => {
    const section =
      connectSectionRef.current;

    if (!section) return;

    const observer =
      new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setConnectVisible(true);

            observer.disconnect();
          }
        },
        {
          threshold: 0.15,
          rootMargin: "0px 0px -80px 0px",
        }
      );

    observer.observe(section);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div className="w-full overflow-x-hidden">

      {/* =======================================================
          SEO
      ======================================================= */}

      <Seo
        title="Alodra — Skincare, one active at a time"
        description="Alodra formulates with a single active ingredient per product, dosed at the concentration that's actually shown to work — printed on the label, not buried in marketing."
        path="/"
      />

      {/* =======================================================
          PROMO STRIP
      ======================================================= */}

      {settings?.promoMessage && (
        <div className="bg-moss text-white text-center text-[12px] tracking-wide py-2.5 px-4">
          {settings.promoMessage}
        </div>
      )}

      {/* =======================================================
          HERO
      ======================================================= */}

      <section className="relative w-full overflow-hidden">

        <img
          src="/alodra-hero.png"
          alt="Alodra skincare — Everyday Care, Thoughtfully Chosen"
          className="w-full h-auto block"
        />

        <Link
          to="/shop"
          className="
            absolute
            left-[4.2%]
            top-[62%]
            inline-flex
            items-center
            justify-center
            gap-2
            bg-[#b95f68]
            text-white
            px-8
            py-3.5
            rounded-md
            text-[14px]
            font-medium
            tracking-wide
            shadow-sm
            transition-all
            duration-300
            hover:bg-[#a94f59]
            hover:-translate-y-0.5
            hover:shadow-md
          "
        >
          Shop Skincare

          <span className="text-[18px] leading-none">
            →
          </span>
        </Link>

      </section>

      {/* =======================================================
          SHOP OUR ESSENTIALS
      ======================================================= */}

      <section
        className="
          bg-[#faf8f5]
          py-16
          sm:py-20
          overflow-hidden
        "
      >

        {/* SECTION HEADER */}

        <div
          className="
            max-w-7xl
            2xl:max-w-[1600px]
            mx-auto
            px-5
          "
        >

          <div
            className="
              flex
              items-end
              justify-between
              mb-8
            "
          >

            <div>

              <p
                className="
                  text-[10px]
                  uppercase
                  tracking-[0.22em]
                  text-[#b85f68]
                  mb-2
                "
              >
                Everyday essentials
              </p>

              <h2
                className="
                  font-display
                  text-[28px]
                  sm:text-[34px]
                  text-[#25221f]
                "
              >
                Shop Our Essentials
              </h2>

            </div>

            {/* DESKTOP VIEW ALL */}

            <Link
              to="/shop"
              className="
                hidden
                sm:flex
                items-center
                gap-1
                text-[12px]
                uppercase
                tracking-[0.1em]
                text-[#625d57]
                hover:text-[#25221f]
                transition-colors
              "
            >
              View all

              <ChevronRight size={14} />
            </Link>

          </div>

        </div>

        {/* LOADING */}

        {isLoading && (
          <div
            className="
              max-w-7xl
              2xl:max-w-[1600px]
              mx-auto
              px-5
            "
          >
            <ProductGridSkeleton />
          </div>
        )}

        {/* ERROR */}

        {isError && (
          <div
            className="
              max-w-7xl
              2xl:max-w-[1600px]
              mx-auto
              px-5
            "
          >
            <ErrorState
              message="We couldn't load products right now."
              onRetry={() => refetch()}
            />
          </div>
        )}

        {/* EMPTY STATE */}

        {!isLoading &&
          !isError &&
          (!data ||
            data.content.length === 0) && (
            <div
              className="
                max-w-7xl
                2xl:max-w-[1600px]
                mx-auto
                px-5
              "
            >
              <p
                className="
                  text-[#77716b]
                  py-10
                  text-center
                "
              >
                Nothing to show here yet — check
                back soon.
              </p>
            </div>
          )}

        {/* PRODUCT CAROUSEL */}

        {!isLoading &&
          !isError &&
          data &&
          data.content.length > 0 && (
            <div className="relative w-full">

              {/* PRODUCT TRACK */}

              <div
                ref={carouselRef}
                className="
                  flex
                  gap-5
                  overflow-x-auto
                  snap-x
                  snap-mandatory
                  scroll-smooth
                  pb-4
                  max-w-7xl
                  2xl:max-w-[1600px]
                  mx-auto
                  px-5
                  [&::-webkit-scrollbar]:hidden
                "
                style={{
                  scrollbarWidth: "none",
                  msOverflowStyle: "none",
                }}
              >

                {data.content.map((product) => (
                  <div
                    key={product.id}
                    data-product-card
                    className="
                      shrink-0
                      snap-start
                      w-[82%]
                      sm:w-[48%]
                      lg:w-[36%]
                      xl:w-[36%]
                    "
                  >
                    <HomeProductCard
                      product={product}
                    />
                  </div>
                ))}

              </div>

              {/* LEFT ARROW */}

              {canScrollLeft && (
                <button
                  type="button"
                  onClick={() =>
                    scrollCarousel("left")
                  }
                  aria-label="Previous products"
                  className="
                    absolute
                    left-4
                    sm:left-6
                    lg:left-8
                    top-[32%]
                    -translate-y-1/2
                    z-20
                    w-12
                    h-12
                    sm:w-14
                    sm:h-14
                    rounded-full
                    bg-white
                    border
                    border-black/5
                    shadow-md
                    flex
                    items-center
                    justify-center
                    text-[#25221f]
                    transition-all
                    duration-300
                    hover:scale-105
                    hover:shadow-lg
                    active:scale-95
                  "
                >
                  <ArrowLeft
                    size={20}
                    strokeWidth={1.4}
                  />
                </button>
              )}

              {/* RIGHT ARROW */}

              {canScrollRight && (
                <button
                  type="button"
                  onClick={() =>
                    scrollCarousel("right")
                  }
                  aria-label="Next products"
                  className="
                    absolute
                    right-4
                    sm:right-6
                    lg:right-8
                    top-[32%]
                    -translate-y-1/2
                    z-20
                    w-12
                    h-12
                    sm:w-14
                    sm:h-14
                    rounded-full
                    bg-white
                    border
                    border-black/5
                    shadow-md
                    flex
                    items-center
                    justify-center
                    text-[#25221f]
                    transition-all
                    duration-300
                    hover:scale-105
                    hover:shadow-lg
                    active:scale-95
                  "
                >
                  <ArrowRight
                    size={20}
                    strokeWidth={1.4}
                  />
                </button>
              )}

            </div>
          )}

        {/* MOBILE VIEW ALL */}

        {!isLoading &&
          !isError &&
          data &&
          data.content.length > 0 && (
            <div
              className="
                flex
                sm:hidden
                justify-center
                mt-8
                px-5
              "
            >

              <Link
                to="/shop"
                className="
                  inline-flex
                  items-center
                  gap-1
                  text-[11px]
                  uppercase
                  tracking-[0.14em]
                  text-[#625d57]
                  hover:text-[#25221f]
                  transition-colors
                "
              >
                View all products

                <ChevronRight size={13} />
              </Link>

            </div>
          )}

      </section>

      {/* =======================================================
          ALODRA REELS
      ======================================================= */}

      <section className="bg-[#faf8f5] py-16 sm:py-20">

        <div
          className="
            max-w-7xl
            2xl:max-w-[1600px]
            mx-auto
            px-5
          "
        >

          {/* SECTION HEADER */}

          <div className="mb-8">

            <p
              className="
                text-[10px]
                uppercase
                tracking-[0.22em]
                text-[#b85f68]
                mb-2
              "
            >
              Alodra rituals
            </p>

            <h2
              className="
                font-display
                text-[28px]
                sm:text-[34px]
                text-[#25221f]
              "
            >
              Everyday care, in action.
            </h2>

          </div>

          {/* FOUR REELS */}

          <div
            className="
              flex
              gap-5
              overflow-x-auto
              snap-x
              snap-mandatory
              pb-4
              sm:grid
              sm:grid-cols-2
              lg:grid-cols-4
              sm:overflow-visible
              [&::-webkit-scrollbar]:hidden
            "
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >

            {/* REEL 1 */}

            <div
              className="
                shrink-0
                snap-start
                w-[72%]
                sm:w-auto
                overflow-hidden
                rounded-2xl
                bg-[#eee9e3]
              "
            >
              <video
                src="/menfacewashalo.mp4"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                className="
                  w-full
                  aspect-[9/16]
                  object-cover
                  block
                "
              />
            </div>

            {/* REEL 2 */}

            <div
              className="
                shrink-0
                snap-start
                w-[82%]
                sm:w-auto
                overflow-hidden
                rounded-2xl
                bg-[#eee9e3]
              "
            >
              <video
                src="/menfacewashalo.mp4"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                className="
                  w-full
                  aspect-[9/16]
                  object-cover
                  block
                "
              />
            </div>

            {/* REEL 3 */}

            <div
              className="
                shrink-0
                snap-start
                w-[82%]
                sm:w-auto
                overflow-hidden
                rounded-2xl
                bg-[#eee9e3]
              "
            >
              <video
                src="/menfacewashalo.mp4"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                className="
                  w-full
                  aspect-[9/16]
                  object-cover
                  block
                "
              />
            </div>

            {/* REEL 4 */}

            <div
              className="
                shrink-0
                snap-start
                w-[72%]
                sm:w-auto
                overflow-hidden
                rounded-2xl
                bg-[#eee9e3]
              "
            >
              <video
                src="/menfacewashalo.mp4"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                className="
                  w-full
                  aspect-[9/16]
                  object-cover
                  block
                "
              />
            </div>

          </div>

        </div>

      </section>

      {/* =======================================================
          DESCRIBE ALODRA
          -------------------------------------------------------
          Separate image cards + coded animations.
      ======================================================= */}

      <section
        ref={describeSectionRef}
        className="
          w-full
          bg-[#faf8f5]
          overflow-hidden
        "
      >

        <div
          className="
            max-w-[1800px]
            mx-auto
            px-4
            sm:px-6
            lg:px-8
            py-14
            sm:py-16
            lg:py-20
          "
        >

          {/* =================================================
              TOP EDITORIAL ROW
          ================================================= */}

          <div
            className="
              grid
              grid-cols-1
              lg:grid-cols-2
              gap-4
              sm:gap-5
              lg:gap-6
              items-stretch
            "
          >

            {/* =================================================
                NATURE IMAGE
                LEFT → RIGHT REVEAL
            ================================================= */}

            <div
              className="
                group
                relative
                overflow-hidden
                rounded-[18px]
                bg-[#eee9e3]
                min-h-[280px]
                sm:min-h-[340px]
                lg:min-h-[390px]
              "
              style={{
                clipPath: describeVisible
                  ? "inset(0 0 0 0)"
                  : "inset(0 100% 0 0)",
                transition:
                  "clip-path 1200ms cubic-bezier(0.77, 0, 0.18, 1)",
                willChange: "clip-path",
              }}
            >

              <img
                src="/describe-nature.png"
                alt="Natural ingredients selected for Alodra skincare"
                className="
                  absolute
                  inset-0
                  w-full
                  h-full
                  object-cover
                  scale-[1.03]
                  transition-transform
                  duration-[1800ms]
                  ease-out
                  group-hover:scale-[1.06]
                "
              />

            </div>

            {/* =================================================
                QUALITY CONTENT
                FADE + SLIDE
            ================================================= */}

            <div
              className={`
                relative
                flex
                flex-col
                justify-center
                rounded-[18px]
                bg-[#f4efe7]
                px-7
                py-10
                sm:px-10
                sm:py-12
                lg:px-14
                lg:py-14
                transition-all
                duration-[1100ms]
                delay-[250ms]
                ease-out

                ${
                  describeVisible
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-8"
                }
              `}
            >

              {/* BRAND */}

              <p
                className="
                  text-[10px]
                  sm:text-[11px]
                  uppercase
                  tracking-[0.38em]
                  text-[#25221f]
                  mb-5
                "
              >
                A L O D R A
              </p>

              {/* HEADING */}

              <h2
                className="
                  font-display
                  text-[#25221f]
                  text-[34px]
                  sm:text-[42px]
                  lg:text-[50px]
                  xl:text-[56px]
                  leading-[1.05]
                  tracking-[-0.025em]
                  max-w-[700px]
                "
              >
                Uncompromising Quality
              </h2>

              {/* DESCRIPTION */}

              <p
                className="
                  mt-6
                  max-w-[650px]
                  text-[#403c38]
                  text-[15px]
                  sm:text-[16px]
                  lg:text-[17px]
                  leading-[1.7]
                "
              >
                At Alodra, we carefully select botanical
                and clinical actives to create simple,
                effective skincare that nourishes deeply
                and fits beautifully into your everyday life.
              </p>

              

              

            </div>

          </div>

          {/* =================================================
              LOWER THREE IMAGE CARDS
          ================================================= */}

          <div
            className="
              grid
              grid-cols-1
              md:grid-cols-3
              gap-4
              sm:gap-5
              lg:gap-6
              mt-4
              sm:mt-5
              lg:mt-6
            "
          >

            {/* =================================================
                FACE
                BOTTOM → TOP REVEAL
            ================================================= */}

            <div
              className="
                group
                relative
                overflow-hidden
                rounded-[18px]
                bg-[#eee9e3]
                aspect-[1.18/1]
              "
              style={{
                clipPath: describeVisible
                  ? "inset(0 0 0 0)"
                  : "inset(100% 0 0 0)",
                transition:
                  "clip-path 1100ms cubic-bezier(0.77, 0, 0.18, 1) 350ms",
                willChange: "clip-path",
              }}
            >

              <img
                src="/describe-face.png"
                alt="Alodra face care"
                className="
                  absolute
                  inset-0
                  w-full
                  h-full
                  object-cover
                  scale-[1.02]
                  transition-transform
                  duration-[1800ms]
                  ease-out
                  group-hover:scale-[1.06]
                "
              />

              {/* HOVER OVERLAY */}

              <div
                className="
                  absolute
                  inset-0
                  bg-black/0
                  transition-colors
                  duration-500
                  group-hover:bg-black/[0.04]
                "
              />

            </div>

            {/* =================================================
                BODY
                BOTTOM → TOP REVEAL
            ================================================= */}

            <div
              className="
                group
                relative
                overflow-hidden
                rounded-[18px]
                bg-[#eee9e3]
                aspect-[1.18/1]
              "
              style={{
                clipPath: describeVisible
                  ? "inset(0 0 0 0)"
                  : "inset(100% 0 0 0)",
                transition:
                  "clip-path 1100ms cubic-bezier(0.77, 0, 0.18, 1) 500ms",
                willChange: "clip-path",
              }}
            >

              <img
                src="/describe-body.png"
                alt="Alodra body care"
                className="
                  absolute
                  inset-0
                  w-full
                  h-full
                  object-cover
                  scale-[1.02]
                  transition-transform
                  duration-[1800ms]
                  ease-out
                  group-hover:scale-[1.06]
                "
              />

              {/* HOVER OVERLAY */}

              <div
                className="
                  absolute
                  inset-0
                  bg-black/0
                  transition-colors
                  duration-500
                  group-hover:bg-black/[0.04]
                "
              />

            </div>

            {/* =================================================
                ROUTINE
                RIGHT → LEFT REVEAL
            ================================================= */}

            <div
              className="
                group
                relative
                overflow-hidden
                rounded-[18px]
                bg-[#eee9e3]
                aspect-[1.18/1]
              "
              style={{
                clipPath: describeVisible
                  ? "inset(0 0 0 0)"
                  : "inset(0 0 0 100%)",
                transition:
                  "clip-path 1200ms cubic-bezier(0.77, 0, 0.18, 1) 650ms",
                willChange: "clip-path",
              }}
            >

              <img
                src="/describe-routine.png"
                alt="The Alodra skincare routine"
                className="
                  absolute
                  inset-0
                  w-full
                  h-full
                  object-cover
                  scale-[1.02]
                  transition-transform
                  duration-[1800ms]
                  ease-out
                  group-hover:scale-[1.06]
                "
              />

              {/* HOVER OVERLAY */}

              <div
                className="
                  absolute
                  inset-0
                  bg-black/0
                  transition-colors
                  duration-500
                  group-hover:bg-black/[0.04]
                "
              />

            </div>

          </div>

        </div>

      </section>

      {/* =======================================================
          BRAND STORY
      ======================================================= */}

      <section className="w-full bg-[#E7F0E5]">

        <div
          className="
            max-w-[1800px]
            mx-auto
            px-6
            sm:px-10
            lg:px-16
            xl:px-20
            py-14
            sm:py-16
            lg:py-20
            xl:py-24
          "
        >

          <div
            className="
              max-w-[1150px]
              ml-auto
              mr-0
            "
          >

            {/* MAIN STATEMENT */}

            <p
              className="
                font-display
                text-[#397F89]
                text-[32px]
                sm:text-[40px]
                md:text-[46px]
                lg:text-[50px]
                xl:text-[58px]
                leading-[1.05]
                tracking-[-0.025em]
              "
            >
              Less noise. More care. Better skin.
            </p>

            {/* DESCRIPTION */}

            <p
              className="
                mt-6
                sm:mt-8
                max-w-[850px]
                text-[#46666B]
                text-[15px]
                sm:text-[17px]
                lg:text-[18px]
                leading-[1.7]
              "
            >
              We believe great skincare starts with knowing
              what your skin needs and giving it exactly that —
              thoughtfully formulated, easy to use, and made
              for every day.
            </p>

            {/* ABOUT US */}

            <Link
              to="/about"
              className="
                group
                inline-flex
                flex-col
                items-start
                mt-8
                sm:mt-10
                text-[#397F89]
              "
            >

              <span
                className="
                  flex
                  items-center
                  gap-2
                  text-[13px]
                  sm:text-[14px]
                  font-medium
                  tracking-[0.04em]
                "
              >
                About Us

                <span
                  className="
                    text-[18px]
                    leading-none
                    transition-transform
                    duration-300
                    group-hover:translate-x-1
                  "
                >
                  →
                </span>

              </span>

              <span
                className="
                  mt-2
                  h-px
                  w-24
                  bg-[#397F89]
                  transition-all
                  duration-300
                  group-hover:w-32
                "
              />

            </Link>

          </div>

        </div>

      </section>

      {/* =======================================================
          CONNECT WITH US
          -------------------------------------------------------
          Main = large square
          Woman = tall portrait
          Man = wider rectangle with extra height
      ======================================================= */}

      <section
        ref={connectSectionRef}
        className="
          w-full
          bg-[#faf8f5]
          overflow-hidden
        "
      >

        <div
          className="
            max-w-[1800px]
            mx-auto
            px-4
            sm:px-6
            lg:px-8
            py-14
            sm:py-16
            lg:py-20
          "
        >

          {/* =================================================
              IMAGE GRID
          ================================================= */}

          <div
            className="
              grid
              grid-cols-1
              lg:grid-cols-[1.65fr_1fr]
              gap-4
              sm:gap-5
              lg:gap-6
              items-stretch
            "
          >

            {/* =================================================
                MAIN IMAGE
            ================================================= */}

            <div
              className="
                group
                relative
                overflow-hidden
                rounded-[20px]
                bg-[#eee9e3]
                w-full
                min-h-[420px]
                sm:min-h-[560px]
                lg:min-h-0
                lg:h-full
              "
              style={{
                clipPath: connectVisible
                  ? "inset(0 0 0 0)"
                  : "inset(0 100% 0 0)",
                transition:
                  "clip-path 1400ms cubic-bezier(0.77, 0, 0.18, 1)",
                willChange: "clip-path",
              }}
            >

              <img
                src="/connect-main.png"
                alt="Alodra skincare lifestyle"
                className="
                  absolute
                  inset-0
                  w-full
                  h-full
                  object-cover
                  object-center
                  scale-[1.02]
                  transition-transform
                  duration-[2200ms]
                  ease-out
                  group-hover:scale-[1.05]
                "
              />

            </div>

            {/* =================================================
                RIGHT COLUMN
            ================================================= */}

            <div
              className="
                flex
                flex-col
                gap-4
                sm:gap-5
                lg:gap-6
              "
            >

              {/* =================================================
                  WOMAN
                  TALL VERTICAL PORTRAIT
              ================================================= */}

              <div
                className="
                  group
                  relative
                  overflow-hidden
                  rounded-[20px]
                  bg-[#eee9e3]
                  w-full
                  aspect-[4/5]
                  lg:aspect-auto
                  lg:min-h-[500px]
                "
                style={{
                  clipPath: connectVisible
                    ? "inset(0 0 0 0)"
                    : "inset(0 0 100% 0)",
                  transition:
                    "clip-path 1200ms cubic-bezier(0.77, 0, 0.18, 1) 250ms",
                  willChange: "clip-path",
                }}
              >

                <img
                  src="/connect-woman.png"
                  alt="Alodra skincare lifestyle"
                  className="
                    absolute
                    inset-0
                    w-full
                    h-full
                    object-cover
                    object-center
                    scale-[1.01]
                    transition-transform
                    duration-[2000ms]
                    ease-out
                    group-hover:scale-[1.05]
                  "
                />

              </div>

              {/* =================================================
                  MAN
                  RECTANGLE WITH A LITTLE MORE HEIGHT
              ================================================= */}

              <div
                className="
                  group
                  relative
                  overflow-hidden
                  rounded-[20px]
                  bg-[#eee9e3]
                  w-full
                  aspect-[16/12]
                  lg:aspect-auto
                  lg:min-h-[360px]
                "
                style={{
                  clipPath: connectVisible
                    ? "inset(0 0 0 0)"
                    : "inset(100% 0 0 0)",
                  transition:
                    "clip-path 1200ms cubic-bezier(0.77, 0, 0.18, 1) 500ms",
                  willChange: "clip-path",
                }}
              >

                <img
                  src="/connect-man.png"
                  alt="Alodra skincare lifestyle"
                  className="
                    absolute
                    inset-0
                    w-full
                    h-full
                    object-cover
                    object-center
                    scale-[1.01]
                    transition-transform
                    duration-[2000ms]
                    ease-out
                    group-hover:scale-[1.05]
                  "
                />

              </div>

            </div>

          </div>

        </div>

        {/* =====================================================
            INSTAGRAM CTA
        ===================================================== */}

        <div
          className={`
            flex
            flex-col
            items-center
            text-center
            px-6
            pb-14
            sm:pb-16
            lg:pb-20
            transition-all
            duration-[1000ms]
            delay-[850ms]
            ease-out

            ${
              connectVisible
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-5"
            }
          `}
        >

          <p
            className="
              text-[10px]
              sm:text-[11px]
              uppercase
              tracking-[0.22em]
              text-[#557A62]
              mb-3
            "
          >
            Follow the Alodra journey
          </p>

          <h2
            className="
              font-display
              text-[#25221f]
              text-[30px]
              sm:text-[38px]
              lg:text-[46px]
              leading-[1.1]
              tracking-[-0.02em]
              max-w-[700px]
            "
          >
            Get updates, skincare tips & everyday glow.
          </h2>

          <p
            className="
              mt-4
              max-w-[560px]
              text-[#6b655f]
              text-[14px]
              sm:text-[16px]
              leading-[1.7]
            "
          >
            Follow us on Instagram for skincare tips, product
            updates, everyday rituals, and a little more Alodra
            in your feed.
          </p>

          {/* INSTAGRAM BUTTON */}

          <a
            href="https://www.instagram.com/alodra.in?stkn=MXEybTYwdXVnZWZkbQ=="
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow Alodra on Instagram"
            className="
              group
              inline-flex
              items-center
              justify-center
              gap-3
              mt-7
              sm:mt-9
              rounded-full
              bg-gradient-to-r
              from-[#F58529]
              via-[#DD2A7B]
              to-[#8134AF]
              px-7
              py-3.5
              text-white
              text-[13px]
              sm:text-[14px]
              font-medium
              tracking-wide
              transition-all
              duration-300
              hover:brightness-110
              hover:-translate-y-0.5
              hover:shadow-lg
            "
          >

            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >

              <rect
                x="3"
                y="3"
                width="18"
                height="18"
                rx="5"
                stroke="currentColor"
                strokeWidth="1.8"
              />

              <circle
                cx="12"
                cy="12"
                r="4"
                stroke="currentColor"
                strokeWidth="1.8"
              />

              <circle
                cx="17.5"
                cy="6.5"
                r="1"
                fill="currentColor"
              />

            </svg>

            Follow us on Instagram

            <span
              className="
                text-[17px]
                leading-none
                transition-transform
                duration-300
                group-hover:translate-x-1
              "
            >
              →
            </span>

          </a>

        </div>

      </section>

      {/* =======================================================
          HOME BANNERS
      ======================================================= */}

      <HomeBanners />

    </div>
  );
}