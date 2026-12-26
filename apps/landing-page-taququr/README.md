# Taququr Landing Page

A showcase landing page website about Taququr and its services — a single,
config-driven page. All copy and page sections live in `config/` files, so
content edits never require touching components.

## Stack

- **Next.js 16** (App Router) with **React 19**
- **Bun** — runtime and package manager (pinned to `bun@1.4.0`)
- **Tailwind CSS 4**
- **next-themes** — light/dark theme support
- **@taququr/ui** — shared UI component library from this monorepo
- **framer-motion** — animations used by the UI sections

## Commands

Install dependencies once with `bun install`, then run any of these from
this folder (`apps/landing-page-taququr`):

| Command | What it does |
| --- | --- |
| `bun run dev` | Start the dev server with Turbopack (http://localhost:3000) |
| `bun run build` | Create a production build |
| `bun run start` | Serve the production build |
| `bun run lint` | Lint the codebase (zero warnings allowed) |
| `bun run check-types` | Type-check with TypeScript (no files emitted) |

## Editing content

Content lives in three config files:

- `config/site.ts` — site identity (name, description, URL), navigation
  links, social links, footer link groups, and the page sections in render
  order.
- `config/header.ts` — header layout and branding.
- `config/footer.ts` — footer layout, socials, and actions.

Placeholder strings follow the marker convention
`Placeholder … — replace me.` — search the config files for `replace me` to
find every string that still needs real copy. Data-level defaults (plan card
names/prices, FAQ entries, nav labels, social hrefs) are intentionally
unmarked; review them at handover.

Section order is constrained: the first section must be `hero` and the last
must be `cta` (enforced in development by `lib/validate-sections.ts`).

For the full setup-and-editing guide, see [`self-setup.md`](./self-setup.md)
in this folder.

## Deploy on Vercel

1. Import this project into Vercel — from the handover folder, or from the
   monorepo with the root directory set to `apps/landing-page-taququr`.
2. Vercel auto-detects the Next.js framework — accept the default build
   settings (`bun run build` / `next start`).
3. Deploy. **No environment variables are required**: this app has no API
   routes, ships no `.env` files, and depends on no external services (the
   `resend` email dependency was removed during handover prep).
