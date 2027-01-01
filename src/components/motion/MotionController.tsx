"use client";

import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { smoothScrollTo } from "@/lib/smoothScroll";
import { useScrollDepth } from "./useScrollDepth";

/*
  One place for page-wide motion, so sections can stay server components and
  opt in with plain attributes:

    data-reveal           the element fades and rises in when scrolled to
    data-reveal-stagger   each direct child reveals on its own; children that
                          arrive together are staggered

  Scroll-linked depth (data-settle, data-tilt and friends) is in
  useScrollDepth. It also turns clicks on in-page links (#id, /#id while on /) into eased
  scrolls. Without JavaScript nothing is hidden and links jump as usual.
*/

const TARGETS =
  "[data-reveal], [data-reveal-stagger] > :not([data-reveal-stagger])";
const STAGGER_MS = 60;
const MAX_STAGGER_MS = 180;
/** Matches --dur-reveal in globals.css. */
const DURATION_MS = 500;

function useScrollReveal(pathname: string) {
  // Layout effect: it must run before the new page paints, or content in
  // view would blink out for a frame after a client-side navigation.
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const elements = Array.from(document.querySelectorAll<HTMLElement>(TARGETS));
    const settle = (el: HTMLElement) => el.setAttribute("data-reveal-done", "");

    // Anything already on screen stays put: no flash, no re-animation of what
    // the reader is looking at. Only what is below the fold gets hidden.
    const pending = elements.filter((el) => {
      if (el.hasAttribute("data-reveal-done")) return false;
      if (el.getBoundingClientRect().top < window.innerHeight) {
        settle(el);
        return false;
      }
      return true;
    });
    root.classList.add("reveal-ready");

    const observer = new IntersectionObserver(
      (entries) => {
        const arriving = entries
          .filter((e) => e.isIntersecting)
          .map((e) => e.target as HTMLElement)
          .sort(
            (a, b) =>
              a.getBoundingClientRect().top - b.getBoundingClientRect().top
          );

        arriving.forEach((el, i) => {
          observer.unobserve(el);
          const delay = Math.min(i * STAGGER_MS, MAX_STAGGER_MS);
          el.style.setProperty("--reveal-delay", `${delay}ms`);
          el.setAttribute("data-revealed", "");
          // Hand the element back to its own styles once it has landed, so
          // its hover transitions are not slowed by the reveal transition.
          window.setTimeout(() => {
            settle(el);
            el.style.removeProperty("--reveal-delay");
          }, delay + DURATION_MS + 50);
        });
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    pending.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
      root.classList.remove("reveal-ready");
    };
  }, [pathname]);
}

function useSmoothAnchors() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;

      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      if (link.target && link.target !== "_self") return;
      if (link.hasAttribute("download")) return;

      const url = new URL(link.href, window.location.href);
      const here = window.location;
      if (
        url.origin !== here.origin ||
        url.pathname !== here.pathname ||
        url.search !== here.search
      )
        return; // another page: let the router handle it

      const id = decodeURIComponent(url.hash.slice(1));
      const target = id ? document.getElementById(id) : null;
      if (id && !target) return;

      event.preventDefault();
      smoothScrollTo(target, () => {
        if (!target) return;
        // Move focus with the view so keyboard and screen reader users land
        // in the section they asked for.
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      });

      const hash = target ? `#${id}` : "";
      if (here.hash !== hash) {
        history.pushState(history.state, "", `${url.pathname}${url.search}${hash}`);
      }
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
}

export function MotionController() {
  const pathname = usePathname();
  useScrollReveal(pathname);
  useScrollDepth(pathname);
  useSmoothAnchors();
  return null;
}
