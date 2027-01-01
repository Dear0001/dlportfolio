import type { ReactNode } from "react";

interface SectionProps {
  id: string;
  title: string;
  intro?: string;
  children: ReactNode;
}

/** A reading section: large title and intro side by side, content below. */
export const Section = ({ id, title, intro, children }: SectionProps) => (
  <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-16 border-t first:border-t-0">
    <div className="shell py-20 md:py-32">
      <header data-reveal className="mb-12 grid gap-5 md:mb-20 lg:grid-cols-12 lg:items-end lg:gap-10">
        <h2 id={`${id}-title`} className="display text-4xl md:text-6xl lg:col-span-7">
          {title}
        </h2>
        {intro && (
          <p className="max-w-[44ch] text-lg leading-relaxed text-muted-foreground lg:col-span-4 lg:col-start-9">
            {intro}
          </p>
        )}
      </header>
      <div data-reveal-stagger>{children}</div>
    </div>
  </section>
);
