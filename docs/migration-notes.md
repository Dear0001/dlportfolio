# Migration notes: Vite + React → Next.js App Router

Date: 2026-12-22

## Mapping

| Vite                         | Next.js                                      |
| ---------------------------- | -------------------------------------------- |
| `index.html` (meta, fonts)   | `src/app/layout.tsx` (Metadata API, `next/font`) |
| `src/main.tsx`, `App.tsx`    | `src/app/layout.tsx`                         |
| `src/pages/Index.tsx`        | `src/app/page.tsx`                           |
| `src/pages/NotFound.tsx`     | `src/app/not-found.tsx`                      |
| `src/index.css`              | `src/app/globals.css` (unchanged)            |
| `public/robots.txt`          | `src/app/robots.ts` (+ new `sitemap.ts`)     |
| `src/data/portfolio.ts`      | split into `src/data/*` and `src/features/projects/data/projects.ts` |
| `src/assets/phea-dalen.jpg`  | `public/images/profile/phea-dalen.jpg` via `next/image` |
| `react-router-dom`           | App Router (single route + 404)              |

## Decisions

- **Next.js 16, React 19.** Turbopack builds; ESLint runs through the ESLint CLI
  (`next lint` no longer exists) with `eslint-config-next` flat config.
- **Tailwind CSS stays on v3.** v4 changes configuration and would mean a styling
  rewrite; the theme and CSS variables are untouched.
- **lucide-react stays on 0.462.** Later versions dropped the GitHub and LinkedIn icons.
- **Fonts** (IBM Plex Sans, Sans Condensed, Mono) are self-hosted by `next/font`
  and exposed as CSS variables used in `tailwind.config.ts`.
- **TypeScript `strict: true`** (Vite config had it off); no code changes were needed.
- **Client Components** only where state or browser APIs are used: Navigation,
  FeaturedProjects (modal state), ProjectDetailModal (Radix dialog), ContactForm,
  and the small path display on the 404 page.
- **Removed unused code:** 43 shadcn/ui components that nothing imported, the
  `hooks/` folder, and the unused QueryClient/Toaster/Tooltip providers, together
  with their packages. Add components back with `npx shadcn@latest add <name>`.
- **Not added:** Framer Motion, React Hook Form and Zod. The site's only animation
  is a CSS keyframe, and the contact form is two fields that open a mail draft;
  adding these libraries would ship JavaScript with no user-facing change.
  `loading.tsx` / `error.tsx` were skipped because the page is fully static.
- The footer now reads "Built with Next.js, TypeScript and Tailwind CSS."
