# Phea Dalen — Portfolio

Personal portfolio of Phea Dalen, Backend Engineer.

Built with Next.js (App Router), React, TypeScript, Tailwind CSS and shadcn/ui.
The whole site is statically rendered.

## Project structure

```
src/
├── app/                 # App Router: layout, page, 404, robots.ts, sitemap.ts, globals.css
├── components/
│   ├── ui/              # shadcn/ui primitives (button, dialog, input, label, textarea)
│   ├── layout/          # Navigation (client), Footer
│   ├── motion/          # MotionController (reveals, in-page scrolling), PageTransition
│   └── shared/          # Section, Horizon
├── features/            # One folder per page section (hero, about, projects, contact, ...)
│   └── projects/        # components, data/projects.ts, types, utils
├── data/                # Profile, experience, skills, education, ecosystem, approach, navigation
├── types/               # Shared TypeScript types
├── lib/                 # cn() helper
└── config/site.ts       # Site URL, title, description, OG image
public/                  # favicon, OG image, images/profile/
```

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

Only `Navigation`, `FeaturedProjects`, `ProjectDetailModal` and `ContactForm`
are Client Components; everything else renders on the server.

## Development

```sh
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run lint
npm run build
```
