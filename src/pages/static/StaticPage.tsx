import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { Seo } from "../../components/Seo";

export function StaticPage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  const { pathname } = useLocation();

  return (
    <>
      <Seo title={title} description={description} path={pathname} />
      <section className="max-w-2xl mx-auto px-5 py-14">
        <h1 className="font-display text-3xl mb-8">{title}</h1>
        <div className="flex flex-col gap-4 text-[14px] text-muted leading-relaxed [&_h2]:font-display [&_h2]:text-lg [&_h2]:text-ink [&_h2]:mt-4 [&_strong]:text-ink">
          {children}
        </div>
      </section>
    </>
  );
}
