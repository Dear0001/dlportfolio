import type { ReactNode } from "react";

interface SectionProps {
  id: string;
  title: string;
  intro?: string;
  children: ReactNode;
}

/** Two-column section: sticky title on the left, content on the right. */
export const Section = ({ id, title, intro, children }: SectionProps) => (
  <section
    id={id}
    aria-labelledby={`${id}-title`}
    className="scroll-mt-16 border-t"
  >
    <div className="mx-auto grid max-w-6xl gap-8 px-5 py-20 sm:px-8 md:grid-cols-12 md:gap-10 md:py-28">
      <header data-reveal className="min-w-0 md:col-span-4">
        <div className="md:sticky md:top-28">
          <h2
            id={`${id}-title`}
            className="font-display text-3xl font-semibold leading-tight md:text-4xl"
          >
            {title}
          </h2>
          {intro && (
            <p className="mt-3 max-w-xs text-muted-foreground">{intro}</p>
          )}
        </div>
      </header>
      <div data-reveal-stagger className="min-w-0 md:col-span-8">
        {children}
      </div>
    </div>
  </section>
);
