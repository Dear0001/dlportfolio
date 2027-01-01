# Phea Dalen — Portfolio

Personal portfolio of Phea Dalen, Backend Engineer.

Built with Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui,
and Three.js (React Three Fiber).
The whole site is statically rendered.

## Project structure

```
src/
├── app/                 # App Router: layout, page, 404, robots.ts, sitemap.ts, globals.css
├── components/
│   ├── ui/              # shadcn/ui primitives (button, dialog, input, label, textarea)
│   ├── layout/          # Navigation (client), LoadingScreen, ScrollProgress, Footer
│   ├── motion/          # MotionController (reveals, in-page scrolling), PageTransition
│   ├── scene/           # The horizon behind the homepage: palettes, WebGL canvas, 2D fallback
│   └── shared/          # Section, ImageFrame
├── features/            # One folder per page section (hero, journey, about, projects, contact, ...)
│   └── projects/        # components, data/projects.ts, types, utils
├── data/                # Profile, photography, experience, skills, education, ecosystem, approach, navigation
├── types/               # Shared TypeScript types
├── lib/                 # cn() helper
└── config/site.ts       # Site URL, title, description, OG image
public/                  # favicon, OG image, images/profile/
```

## The world

The homepage is one place in five chapters, joined by water: a flooded entrance
hall, a limestone bay, and the engineering, projects and closing chapters.
`components/scene/scenes.ts` holds the light and camera position for each, read
by both the WebGL world and its 2D version.

- `data-chapter` wraps a whole chapter. The camera's route and the header menu
  (`src/data/navigation.ts`) both follow it.
- `CinematicScene` gives a stretch of the page its light (`data-scene`) and its
  light or dark text (`data-tone`, which the header follows too).
- `data-stop` marks where the camera pauses inside a chapter. The stops are
  listed in `scenes.ts`.
- `data-picture` is a picture that stands in the 3D bay (`world/pictures.ts`).
  Its button and image stay in the page and are laid over the 3D one.
- The engineering chamber (`world/chamber.ts`) is a system diagram. Its signs
  only name things listed in `data/experience.ts`.
- The exhibition hall (`world/gallery.ts`) has a room for each project, in page
  order. A new project needs a room there, a stop in `scenes.ts` and its name as
  `data-stop`.
- The chapters end on an open terrace (`world/terrace.ts`), where Contact is.
- `data-window` marks where the world can be seen. When none is on screen the
  canvas stops rendering.
- `SceneTransition` is the gap between two chapters where the light changes. The
  `long` one after the hero is where the camera sails through the name.

The 3D world is plain Three.js in `components/scene/world/`, apart from React:
`createWorld.ts` owns the camera, the water's mirror and every frame,
`hall.ts` the entrance hall, `nameLetters.ts` the name, `land.ts` the mountains,
rocks and lighthouse, `boat.ts` the lantern boat. The letters are measured from the real `<h1>`, which stays in
the page for readers, search and the 2D version. If the name or its font changes,
regenerate `glyphs.ts`.

`LoadingScreen` covers a page with its skeleton on a visit or a refresh, until
fonts and scripts are ready. `HeroSkeleton` and `CaseStudySkeleton` repeat the
layout classes of the components they stand in for, so change them together. The
longest it can stay is `--hold` plus `--leave` in `globals.css`.

WebGL loads after the page is idle, on screens from 1024px. Phones, tablets,
reduced motion, data saver, missing or slow WebGL all get the 2D version.


Journey pictures (cartoon versions of photographs, in
`public/images/journey/`) are listed in `src/data/photography.ts`. A product's homepage colours are `world` in `projects.ts`.

## Editing content

All text lives in `src/data/` and `src/features/projects/data/projects.ts`.
Components only handle layout. Keep every claim verifiable.

The employer is deliberately not named. The CV download is hidden: to bring it
back, put a cleaned PDF in `public/` and set `cv` in `src/data/profile.ts`.

Full engineering case studies (overview with screenshot, problem and objectives,
role, architecture diagram, data model, API decisions, challenges, testing and
CI/CD, results) live in `src/features/projects/data/caseStudies.ts`, keyed by
project slug. Only the server-rendered `/projects/[slug]` page imports that file,
so it never reaches the homepage bundle. A project without an entry there gets
the shorter write-up. Screenshots go in `public/images/projects/<slug>/`.

Client Components: `Navigation`, `ScrollProgress`, `MotionController`,
`HorizonStage` and its canvas, `QuickPreview` with its dialog, `ContactForm` and
the diagram viewers. Everything else renders on the server.

## Development

```sh
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run lint
npm run build
```
