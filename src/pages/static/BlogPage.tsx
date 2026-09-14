const POSTS = [
  {
    title: "Why we only ever use one active per product",
    excerpt: "Stacking five actives at low doses feels generous. It's usually just marketing — here's the case for one active, dosed properly.",
  },
  {
    title: "Reading a skincare label like a chemist",
    excerpt: "INCI lists are ordered by concentration until about 1% — after that, order tells you almost nothing. Here's what actually matters.",
  },
  {
    title: "Sunscreen reapplication, honestly",
    excerpt: "Most people apply about a third of the SPF used in lab testing. What that means for real-world protection.",
  },
];

export function BlogPage() {
  return (
    <section className="max-w-3xl mx-auto px-5 py-14">
      <h1 className="font-display text-3xl mb-2">Journal</h1>
      <p className="text-[13px] text-muted mb-10">
        Notes on ingredients, formulation, and skincare that's more evidence than trend.
      </p>
      <div className="flex flex-col gap-8">
        {POSTS.map((post) => (
          <article key={post.title} className="border-b border-line pb-8">
            <h2 className="font-display text-xl mb-2">{post.title}</h2>
            <p className="text-[14px] text-muted leading-relaxed">{post.excerpt}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
