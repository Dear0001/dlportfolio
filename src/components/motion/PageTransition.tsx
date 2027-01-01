import { ViewTransition, type ReactNode } from "react";

/**
 * Crossfades page content on client-side navigation while the header stays
 * put. Styles are in globals.css; browsers without support just swap pages.
 *
 * It must be the outermost element a page returns: React ignores enter and
 * exit when a DOM node sits above <ViewTransition>.
 */
export const PageTransition = ({ children }: { children: ReactNode }) => (
  <ViewTransition enter="page" exit="page" default="none">
    {children}
  </ViewTransition>
);
