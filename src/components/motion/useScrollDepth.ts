import { useEffect } from "react";

/*
  Scroll-linked depth, on wide screens only. GSAP is loaded when the browser is
  idle, so nothing waits for it: every element already sits in its final place.

    data-settle="90"   rises this many pixels and locks into place as its
                       [data-settle-stage] reaches the top of the screen
    data-depth="40"    drifts this many pixels slower than the page
    data-tilt="-14"    turns from this many degrees to face the reader
    data-draw          a line that draws itself from top to bottom
*/
export function useScrollDepth(pathname: string) {
  useEffect(() => {
    const query = window.matchMedia(
      "(min-width: 1024px) and (prefers-reduced-motion: no-preference)"
    );
    if (!query.matches) return;
    if (!document.querySelector("[data-settle], [data-depth], [data-tilt], [data-draw]")) return;

    let cancelled = false;
    let revert: (() => void) | undefined;

    const load = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      const media = gsap.matchMedia();
      media.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const all = (name: string) => gsap.utils.toArray<HTMLElement>(`[data-${name}]`);

        all("settle").forEach((el) => {
          gsap.from(el, {
            y: Number(el.dataset.settle),
            ease: "power2.out",
            scrollTrigger: {
              trigger: el.closest("[data-settle-stage]"),
              start: "top 95%",
              end: "top top",
              scrub: 0.4,
            },
          });
        });
        all("depth").forEach((el) => {
          const travel = Number(el.dataset.depth);
          gsap.fromTo(
            el,
            { y: travel },
            {
              y: -travel,
              ease: "none",
              scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: 0.4 },
            }
          );
        });
        all("tilt").forEach((el) => {
          gsap.from(el, {
            rotateY: Number(el.dataset.tilt),
            rotateX: 9,
            z: -180,
            ease: "power1.out",
            scrollTrigger: { trigger: el.parentElement, start: "top 95%", end: "center 55%", scrub: 0.4 },
          });
        });
        all("draw").forEach((el) => {
          gsap.from(el, {
            scaleY: 0,
            ease: "none",
            scrollTrigger: { trigger: el.parentElement, start: "top 75%", end: "bottom 60%", scrub: 0.4 },
          });
        });
      });
      revert = () => media.revert();
    };

    let idle = 0;
    if ("requestIdleCallback" in window) idle = requestIdleCallback(load, { timeout: 1000 });
    else void load();

    return () => {
      cancelled = true;
      if (idle) cancelIdleCallback(idle);
      revert?.();
    };
  }, [pathname]);
}
