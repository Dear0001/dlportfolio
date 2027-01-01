"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

/** Long enough to be read as a loading page and not as a flicker. */
const MIN_MS = 600;

const never = () => () => {};

/*
  Covers a page with its skeleton while fonts and scripts arrive. It is part of
  the server's HTML, so it shows before any script runs, and the cap in
  globals.css (.loader) clears it even if none ever does. The page is complete
  underneath the whole time.
*/
export const LoadingScreen = ({ children }: { children: ReactNode }) => {
  // True only for the page the server sent: a visit or a refresh. Pages opened
  // from a link inside the site are rendered here and have nothing to wait for.
  const fromServer = useSyncExternalStore(never, () => false, () => true);
  const [shown, setShown] = useState(fromServer);
  const screen = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = screen.current;
    if (!el) return;
    const leaving = el
      .getAnimations()
      .find((a) => a instanceof CSSAnimation && a.animationName === "loader-leave");
    if (!leaving) return;

    let current = true;
    let timer = 0;
    leaving.finished.then(
      () => current && setShown(false),
      () => {}
    );

    // Skip what is left of the wait and go straight to the fade.
    const leave = () => {
      const delay = Number(leaving.effect?.getTiming().delay ?? 0);
      if (Number(leaving.currentTime) < delay) leaving.currentTime = delay;
    };
    document.fonts.ready.then(() => {
      if (current) timer = window.setTimeout(leave, MIN_MS - Number(leaving.currentTime));
    });

    // The page should not move while nobody can see it.
    const hold = (event: Event) => event.preventDefault();
    el.addEventListener("wheel", hold, { passive: false });
    el.addEventListener("pointerdown", leave);
    window.addEventListener("keydown", leave);
    return () => {
      current = false;
      window.clearTimeout(timer);
      el.removeEventListener("wheel", hold);
      el.removeEventListener("pointerdown", leave);
      window.removeEventListener("keydown", leave);
    };
  }, []);

  if (!shown) return null;
  return (
    <div ref={screen} aria-hidden="true" className="loader">
      {children}
    </div>
  );
};
