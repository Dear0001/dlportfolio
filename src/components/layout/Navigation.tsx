"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { chapterOf, chapters } from "@/data/navigation";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";
import { ScrollProgress } from "./ScrollProgress";
import {
  SCROLL_END,
  SCROLL_START,
  smoothScrollTo,
  type SmoothScrollDetail,
} from "@/lib/smoothScroll";

/** Stays in the header on small screens, where the other links are in a menu. */
const pinned = chapters.find((item) => item.id === "contact");

interface NavigationProps {
  /** The page opens on a dark scene, so the header starts with light text. */
  startsDark?: boolean;
}

export const Navigation = ({ startsDark = false }: NavigationProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [dark, setDark] = useState(startsDark);
  const pathname = usePathname();

  const listRef = useRef<HTMLUListElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  // While an eased scroll runs, the destination stays highlighted instead of
  // every section the page passes on the way.
  const lockedRef = useRef(false);

  useEffect(() => {
    const places = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]"));

    const observer = new IntersectionObserver(
      (entries) => {
        if (lockedRef.current) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive((entry.target as HTMLElement).dataset.chapter ?? null);
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    places.forEach((place) => observer.observe(place));

    const tones = Array.from(document.querySelectorAll<HTMLElement>("[data-tone]"));

    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      setScrolled(y > 8);

      // Take on the colours of whatever is passing under the header.
      const under = tones.findLast((el) => el.getBoundingClientRect().top <= 32);
      if (under) setDark(under.dataset.tone === "dark");
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    const onStart = (e: Event) => {
      const { id } = (e as CustomEvent<SmoothScrollDetail>).detail;
      lockedRef.current = true;
      setActive(chapterOf(id ?? "top"));
    };
    const onEnd = () => {
      lockedRef.current = false;
    };
    window.addEventListener(SCROLL_START, onStart);
    window.addEventListener(SCROLL_END, onEnd);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener(SCROLL_START, onStart);
      window.removeEventListener(SCROLL_END, onEnd);
    };
  }, []);

  // Slide the underline to the active link.
  const placeIndicator = useCallback(() => {
    const indicator = indicatorRef.current;
    const list = listRef.current;
    if (!indicator || !list) return;
    const link = active
      ? list.querySelector<HTMLElement>(`a[data-nav-id="${active}"]`)
      : null;
    if (!link) {
      indicator.style.opacity = "0";
      return;
    }
    // Inset to match the link's text, not its padded hit area.
    const inset = 12;
    indicator.style.opacity = "1";
    indicator.style.width = `${link.offsetWidth - inset * 2}px`;
    indicator.style.transform = `translateX(${link.offsetLeft + inset}px)`;
  }, [active]);

  useLayoutEffect(() => {
    placeIndicator();
    window.addEventListener("resize", placeIndicator);
    document.fonts?.ready.then(placeIndicator);
    return () => window.removeEventListener("resize", placeIndicator);
  }, [placeIndicator]);

  // Close the mobile menu with Escape.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  return (
    <header
      style={{ viewTransitionName: "site-header" }}
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b text-foreground transition-colors duration-300",
        dark && "dusk",
        scrolled || isOpen
          ? "border-border bg-background/95 backdrop-blur-sm"
          : "border-transparent"
      )}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <nav
        aria-label="Primary"
        className="shell flex h-16 items-center justify-between"
      >
        <Link
          href="/"
          className="font-display text-lg font-semibold"
          onClick={(e) => {
            setIsOpen(false);
            // Already home: glide back to the top instead of a no-op navigation.
            if (pathname === "/") {
              e.preventDefault();
              smoothScrollTo(null);
              if (location.hash) history.pushState(history.state, "", "/");
            }
          }}
        >
          {profile.name}
        </Link>

        <ul ref={listRef} className="relative hidden items-center gap-1 lg:flex">
          {chapters.map((item) => (
            <li key={item.id}>
              <a
                href={`/#${item.id}`}
                data-nav-id={item.name}
                aria-current={active === item.name ? "location" : undefined}
                className={cn(
                  "block rounded px-3 py-2 text-sm transition-colors duration-300",
                  active === item.name
                    ? "text-foreground"
                    : "text-foreground/80 hover:text-foreground"
                )}
              >
                {item.label}
              </a>
            </li>
          ))}
          <span
            ref={indicatorRef}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0.5 left-0 h-0.5 rounded-full bg-primary opacity-0 transition-[transform,width,opacity] duration-300 ease-out-expo"
          />
        </ul>

        <div className="flex items-center gap-2 lg:hidden">
          {pinned && (
            <a
              href={`/#${pinned.id}`}
              onClick={() => setIsOpen(false)}
              className="px-3 py-2.5 text-sm font-medium"
            >
              {pinned.label}
            </a>
          )}
        <button
          type="button"
          className="-mr-2 rounded p-3"
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          onClick={() => setIsOpen((open) => !open)}
        >
          <span className="relative block h-5 w-5">
            <Menu
              aria-hidden="true"
              className={cn(
                "absolute inset-0 h-5 w-5 transition-all duration-300",
                isOpen ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"
              )}
            />
            <X
              aria-hidden="true"
              className={cn(
                "absolute inset-0 h-5 w-5 transition-all duration-300",
                isOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"
              )}
            />
          </span>
        </button>
        </div>
      </nav>

      {/* Always rendered so it can animate both ways; inert while closed. */}
      <div
        id="mobile-menu"
        inert={!isOpen}
        className={cn(
          "grid transition-[grid-template-rows] duration-300 ease-out-expo lg:hidden",
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        )}
      >
        <div className="overflow-hidden">
          <ul className="border-t px-5 pb-4 pt-2">
            {chapters.map((item, i) => (
              <li
                key={item.id}
                style={{ transitionDelay: isOpen ? `${60 + i * 35}ms` : "0ms" }}
                className={cn(
                  "list-none transition-[opacity,transform] duration-300",
                  isOpen ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0"
                )}
              >
                <a
                  href={`/#${item.id}`}
                  onClick={() => setIsOpen(false)}
                  aria-current={active === item.name ? "location" : undefined}
                  className={cn(
                    "block py-3 text-base transition-colors",
                    active === item.name ? "text-foreground" : "text-muted-foreground"
                  )}
                >
                  {item.label}
                </a>
                {item.sections && (
                  <ul className="-mt-1 flex flex-wrap gap-x-6 pb-2">
                    {item.sections.map((section) => (
                      <li key={section.id}>
                        <a
                          href={`/#${section.id}`}
                          onClick={() => setIsOpen(false)}
                          className="block py-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                        >
                          {section.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <ScrollProgress />
    </header>
  );
};
