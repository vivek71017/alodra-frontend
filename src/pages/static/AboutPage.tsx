import { StaticPage } from "./StaticPage";

export function AboutPage() {
  return (
    <StaticPage title="About Alodra" description="Alodra formulates skincare around a single dosed active per product — no proprietary blends, no hidden percentages.">
      <p>
        Alodra started from a simple frustration: most skincare marketing talks about
        "glow" and "radiance" without ever saying what's actually in the bottle, at what
        concentration, or why that dose was chosen.
      </p>
      <p>
        We formulate around a single active ingredient per product, dosed at the level
        clinical research actually supports — and we print that percentage on the label,
        not just in a footnote. If a product says 10% Niacinamide, that's what's in it.
      </p>
      <h2>What we don't do</h2>
      <p>
        We don't chase trends with untested actives, and we don't stack five "hero
        ingredients" into one bottle at doses too low to do anything. One active, one job,
        a dose that works.
      </p>
      <h2>Where we're based</h2>
      <p>
        Alodra ships across India, with facewash, sunscreen, lotion, and moisturizer
        formulated and tested for a range of skin types and climates.
      </p>
    </StaticPage>
  );
}
