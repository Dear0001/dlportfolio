"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { timeOfDay } from "@/components/scene/scenes";
import { boatSpot, setVisit, useVisit, visit } from "@/components/scene/visit";
import { Button } from "@/components/ui/button";
import { education } from "@/data/education";
import { profile, voyage } from "@/data/profile";
import { secondarySkills, skillGroups } from "@/data/skills";
import { SkillList, UseMark, useLabel } from "@/features/skills/components/TechnicalSkills";
import { cn } from "@/lib/utils";
import type { SkillUse } from "@/types/common.types";

const { degree, training } = education;

/** Scrolling this far while aboard means the reader wants the page back. */
const SCROLL_AWAY = 48;
/** How often to check that no words are passing in front of the boat. */
const CHECK_MS = 180;

/** Set on coming ashore: the boat cannot take focus back until it can be seen. */
let refocus = false;

/** What was pressed to come aboard the still version. */
let opener: Element | null = null;

const board = (ending: boolean) => {
  opener = document.activeElement;
  setVisit({ aboard: true, ending });
};

/** The light of the last chapter, where the boat comes in. */
const atTheEnd = () => timeOfDay.current > 3.5;
const leave = () => setVisit({ aboard: false });

/** Gives the opener focus again, as soon as the page around it can be seen. */
const returnFocus = (tries = 40) => {
  if (visit().aboard || !(opener instanceof HTMLElement) || document.activeElement !== document.body) return;
  opener.focus({ preventScroll: true });
  if (document.activeElement !== opener && tries > 0) requestAnimationFrame(() => returnFocus(tries - 1));
};

/** Whether something to read or press lies within this box on the screen. */
const covered = (left: number, top: number, right: number, bottom: number) => {
  const words = document.createRange();
  return Array.from(
    document.querySelectorAll<HTMLElement>("main :is(h2, h3, p, a, button, form, figure), header")
  ).some((el) => {
    // Both are still there once out of sight: the opening words after they have
    // faded, and a picture the camera has passed.
    if (el.closest("[data-opening-words][data-sailed], [data-away]")) return false;
    let box = el.getBoundingClientRect();
    // A paragraph can be far larger than what is written in it.
    if (el.matches("h2, h3, p")) {
      words.selectNodeContents(el);
      box = words.getBoundingClientRect();
    }
    return box.width > 0 && box.left < right && box.right > left && box.top < bottom && box.bottom > top;
  });
};

/** An ordinary button that stays on the boat, which is drawn behind the page. */
const BoatButton = () => {
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let checked = 0;
    let clear = false;
    boatSpot.show = (spot) => {
      const el = button.current;
      if (!el) return;
      const ending = atTheEnd();
      el.toggleAttribute("data-ending", ending);
      if (spot) {
        const width = Math.max(88, spot.size * 1.15);
        const height = Math.max(56, spot.size * 0.55);
        const now = performance.now();
        if (now - checked > CHECK_MS) {
          checked = now;
          // The label stands above the boat and needs the room as well.
          const half = Math.max(width, ending ? 176 : 0) / 2;
          clear =
            spot.x > half &&
            spot.x < window.innerWidth - half &&
            !covered(spot.x - half, spot.y - height / 2 - 34, spot.x + half, spot.y + height / 2);
        }
        el.style.width = `${width.toFixed(0)}px`;
        el.style.height = `${height.toFixed(0)}px`;
        el.style.transform = `translate(${spot.x.toFixed(1)}px, ${spot.y.toFixed(1)}px) translate(-50%, -50%)`;
      }
      const offered = spot !== null && clear;
      el.toggleAttribute("data-offered", offered);
      if (offered && refocus) {
        refocus = false;
        if (document.activeElement === document.body) el.focus({ preventScroll: true });
      }
      el.classList.toggle("dusk", timeOfDay.current < 0.5);
    };
    return () => {
      boatSpot.show = null;
    };
  }, []);

  return (
    <button ref={button} type="button" data-boat onClick={() => board(atTheEnd())} className="boat-button text-foreground">
      <span className="boat-label boat-label-start">
        Step aboard<span className="sr-only"> the boat and meet {profile.name}</span>
      </span>
      <span className="boat-label boat-label-end">See everything I know</span>
    </button>
  );
};

/** Everything he knows: the same lists as the page's own sections, together. */
const Knowledge = () => (
  <div
    role="region"
    aria-label="Skills, training and education"
    tabIndex={0}
    className="knowledge mt-4 max-h-[38svh] overflow-y-auto overscroll-contain pr-3 text-[0.9375rem] leading-relaxed lg:max-h-[60svh]"
  >
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
      {(Object.keys(useLabel) as SkillUse[]).map((use) => (
        <li key={use}>
          <UseMark use={use} />
          {useLabel[use]}
        </li>
      ))}
    </ul>
    <dl className="mt-3 divide-y divide-foreground/15 border-y border-foreground/15">
      {[...skillGroups, { title: "Also worked with", items: secondarySkills }].map(({ title, items }) => (
        <div key={title} className="py-2.5">
          <dt className="font-display font-semibold">{title}</dt>
          <dd>
            <SkillList items={items} className="gap-x-4 gap-y-0.5 [&>li]:text-foreground" />
          </dd>
        </div>
      ))}
      <div className="py-2.5">
        <dt className="font-display font-semibold">
          {training.program}, {training.school}
        </dt>
        <dd>
          <p>{training.totalHours.toLocaleString("en")} hours</p>
          <ul>
            {training.topics.map(({ title, items }) => (
              <li key={title}>
                {title}: {items.join(", ")}
              </li>
            ))}
          </ul>
        </dd>
      </div>
      <div className="py-2.5">
        <dt className="font-display font-semibold">{degree.school}</dt>
        <dd>
          {degree.program}, {degree.period}
        </dd>
      </div>
    </dl>
  </div>
);

/** The words beside him, and the way back. */
const Aboard = ({ picture, ending }: { picture: boolean; ending: boolean }) => {
  const back = useRef<HTMLButtonElement>(null);
  const [dark] = useState(() => picture || timeOfDay.current < 0.5);

  useEffect(() => {
    const start = window.scrollY;
    const root = document.documentElement;
    root.dataset.aboard = "";
    back.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") leave();
    };
    const onScroll = () => {
      if (Math.abs(window.scrollY - start) > SCROLL_AWAY) leave();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
      delete root.dataset.aboard;
      root.dataset.ashore = "";
      refocus = !picture;
      // By then the dialog, which still holds focus here, is gone.
      if (picture) requestAnimationFrame(() => returnFocus());
    };
  }, [picture]);

  return (
    <div
      role="dialog"
      aria-labelledby="voyage-name"
      aria-describedby="voyage-story"
      className={cn("aboard fixed inset-x-0 top-0 z-50 h-[100svh] text-foreground", dark && "dusk")}
    >
      {picture && (
        <picture>
          <source media="(max-width: 1023px)" srcSet="/images/journey/aboard-tall.webp" />
          <img
            src="/images/journey/aboard.webp"
            alt={`An illustration of ${profile.name} in a black hoodie, with an oar and a rope at the bow of a small wooden boat at sunrise`}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </picture>
      )}
      <div className="shell relative flex h-full items-end pb-10 lg:items-center lg:justify-end lg:pb-0">
        <div data-ending={ending || undefined}
          className={cn("aboard-words w-full", ending ? "lg:w-[min(31rem,40vw)]" : "lg:w-[min(27rem,36vw)]")}>
          <h2
            id="voyage-name"
            className={cn(
              "display leading-none",
              ending
                ? "text-[clamp(1.6rem,7vw,2.4rem)] lg:text-[clamp(1.9rem,2.8vw,2.6rem)]"
                : "text-[clamp(2rem,9vw,3rem)] uppercase lg:text-[clamp(2.4rem,4vw,3.8rem)]"
            )}
          >
            {ending ? voyage.cargo : profile.name}
          </h2>
          {ending ? (
            <p id="voyage-story" className="mt-2 text-base">
              {voyage.cargoIntro}
            </p>
          ) : (
            <p className="mt-4 font-display text-lg font-semibold leading-snug lg:text-xl">{voyage.line}</p>
          )}
          {ending ? (
            <Knowledge />
          ) : (
            <p id="voyage-story" className="mt-3 max-w-[42ch] text-base leading-relaxed">
              {voyage.story}
            </p>
          )}
          <Button ref={back} size="lg" onClick={leave} className="mt-6 px-6">
            <ArrowLeft aria-hidden="true" />
            Return to the voyage
          </Button>
        </div>
      </div>
    </div>
  );
};

/**
 * The boat is the journey: step aboard and its owner is there. The 3D world
 * brings the camera alongside; without it the same words come with a picture.
 */
export const BoatJourney = () => {
  const { aboard, by, ending } = useVisit();
  return (
    <>
      {by === "world" && <BoatButton />}
      {aboard && by !== "nobody" && <Aboard picture={by === "picture"} ending={ending} />}
    </>
  );
};

/** Takes the boat's place where there is no 3D world. */
export const StillBoatButton = ({ ending = false }: { ending?: boolean }) => {
  const { by } = useVisit();
  if (by !== "picture") return null;
  return (
    <button type="button" onClick={() => board(ending)} className="min-h-11 underline decoration-foreground/40 underline-offset-4 transition-colors hover:decoration-foreground">
      {ending ? "Step aboard to see everything I know" : "Step aboard"}
      {!ending && <span className="sr-only"> the boat and meet {profile.name}</span>}
    </button>
  );
};
