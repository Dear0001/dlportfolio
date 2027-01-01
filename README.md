# Phea Dalen — Portfolio

Personal portfolio of Phea Dalen, Backend Engineer.

Built with Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui,
Three.js (React Three Fiber) and GSAP.
The whole site is statically rendered.

## Project structure

```
src/
├── app/                 # App Router: layout, page, 404, robots.ts, sitemap.ts, globals.css
├── components/
│   ├── ui/              # shadcn/ui primitives (button, dialog, input, label, textarea)
│   ├── layout/          # Navigation (client), ScrollProgress, Footer
│   ├── motion/          # MotionController (reveals, in-page scrolling), useScrollDepth (GSAP), PageTransition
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

## The horizon

The homepage is one sea seen over one day. `components/scene/scenes.ts` holds a
palette for each hour (first light, overcast, clear, dusk, night, new day), read
by both the WebGL world and its 2D version.

- `CinematicScene` gives a stretch of the page its hour (`data-scene`) and its
  light or dark text (`data-tone`, which the header follows too).
- `data-window` marks where the world can be seen. When none is on screen the
  canvas stops rendering.
- `SceneTransition` is the gap between two scenes where the light changes. The
  `long` one after the hero is where the camera sails through the name.

The 3D world is plain Three.js in `components/scene/world/`, apart from React:
`createWorld.ts` owns the camera, the water's mirror and every frame,
`nameLetters.ts` the name, `land.ts` the islands, rocks and lighthouse, `boat.ts`
the lantern boat. The letters are measured from the real `<h1>`, which stays in
the page for readers, search and the 2D version. If the name or its font changes,
regenerate `glyphs.ts`.

WebGL loads after the page is idle, on screens from 1024px. Phones, tablets,
reduced motion, data saver, missing or slow WebGL all get the 2D version.

Scroll-linked depth uses plain attributes (`data-settle`, `data-depth`,
`data-tilt`, `data-draw`), described in `components/motion/useScrollDepth.ts`.

Journey and closing pictures (cartoon versions of photographs, in
`public/images/journey/`) are listed in `src/data/photography.ts`. `horizon` is where the sea
line crosses the picture, which is how the Journey photographs line up with the
sea behind them. A product's homepage colours are `world` in `projects.ts`.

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
