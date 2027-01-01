import type { ReactNode } from "react";

interface SectionProps {
  id: string;
  title: string;
  intro?: string;
  /** Put the title above full-width content instead of beside it. */
  wide?: boolean;
  children: ReactNode;
}

/** Two-column section: sticky title on the left, content on the right. */
export const Section = ({ id, title, intro, wide, children }: SectionProps) => (
  <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-16 border-t">
    <div
      className={
        wide
          ? "mx-auto max-w-6xl px-5 py-20 sm:px-8 md:py-28"
          : "mx-auto grid max-w-6xl gap-8 px-5 py-20 sm:px-8 md:grid-cols-12 md:gap-10 md:py-28"
      }
    >
      <header data-reveal className={wide ? "mb-12 md:mb-16" : "min-w-0 md:col-span-4"}>
        <div className={wide ? undefined : "md:sticky md:top-28"}>
          <h2
            id={`${id}-title`}
            className={
              wide
                ? "font-display text-4xl font-semibold leading-tight tracking-[-0.015em] md:text-6xl"
                : "font-display text-3xl font-semibold leading-tight md:text-4xl"
            }
          >
            {title}
          </h2>
          {intro && (
            <p className={wide ? "mt-5 max-w-[62ch] text-lg leading-relaxed text-muted-foreground" : "mt-3 max-w-xs text-muted-foreground"}>
              {intro}
            </p>
          )}
        </div>
      </header>
      <div data-reveal-stagger className={wide ? undefined : "min-w-0 md:col-span-8"}>
        {children}
      </div>
    </div>
  </section>
);
