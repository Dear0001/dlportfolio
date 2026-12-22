# Phea Dalen — Portfolio

Personal portfolio of Phea Dalen, Backend Engineer and Full-Stack Developer.

Built with Next.js (App Router), React, TypeScript, Tailwind CSS and shadcn/ui.
The whole site is statically rendered.

## Project structure

```
src/
├── app/                 # App Router: layout, page, 404, robots.ts, sitemap.ts, globals.css
├── components/
│   ├── ui/              # shadcn/ui primitives (button, dialog, input, label, textarea)
│   ├── layout/          # Navigation (client), Footer
│   └── shared/          # Section
├── features/            # One folder per page section (hero, about, projects, contact, ...)
│   └── projects/        # components, data/projects.ts, types, utils
├── data/                # Profile, experience, skills, education, ecosystem, approach, navigation
├── types/               # Shared TypeScript types
├── lib/                 # cn() helper
└── config/site.ts       # Site URL, title, description, OG image
public/                  # CV, favicon, OG image, images/profile/
```

## Editing content

All text lives in `src/data/` and `src/features/projects/data/projects.ts`.
Components only handle layout. Keep every claim verifiable.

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
