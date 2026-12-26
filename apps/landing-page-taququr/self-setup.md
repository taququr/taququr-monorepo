# Taququr Landing Page — setup guide

This folder contains the complete website. All copy, links, and page sections
are driven by configuration files in `config/`, so content edits never require
touching code. This guide covers setup, editing, and deployment — plus the one
handover-specific quirk (a known lint issue) and how to regenerate the social
preview image after the copy pass.

It applies to this handover folder and to the monorepo app
(`apps/landing-page-taququr/`) alike.

## 1. Requirements

- **[Bun](https://bun.sh) 1.4 or newer** — the project pins `bun@1.4.0` in
  `package.json`.
  - macOS / Linux: `curl -fsSL https://bun.sh/install | bash`
  - Windows (PowerShell): `powershell -c "irm bun.sh/install.ps1|iex"`
- Then install dependencies once, from this folder:

```bash
bun install
```

No registry login or token is needed — see "What ships in this folder" below.

## 2. Run the site

| Command | What it does |
| --- | --- |
| `bun run dev` | Dev server with hot reload (Turbopack) at http://localhost:3000 |
| `bun run build` | Production build |
| `bun run start` | Serve the production build |
| `bun run check-types` | TypeScript type-check (writes no files) |

**Known issue — `bun run lint`.** The folder also defines a `lint` script
(`eslint . --max-warnings 0`), but in this handover export it currently fails
with 88 problems — all of them inside the vendored `vendor/taququr-ui` package
(react-hooks rules vs `eslint-config-next`), none in the site's own code. This
is a known issue flagged during handover prep; it does not affect running,
building, or deploying the site. The script is left out of the table above on
purpose.

## 3. Edit the copy

Content lives in three files:

- `config/site.ts` — site identity (name, description, URL), navigation
  links, social links, footer link groups, and the page sections in render
  order.
- `config/header.ts` — header branding, nav links, action button, and layout
  variants (desktop/mobile pattern, transparency).
- `config/footer.ts` — footer variant, brand, socials, actions, copyright.

### The placeholder marker

Every string that still needs real copy reads exactly:

`Placeholder … — replace me.`

…where `…` is the field name — currently one of `headline`, `subheadline`,
`heading`, `subheading`, `tagline`, or `answer`. The dash is a single em dash
(—), not two hyphens. There are 13 such strings right now, spread across the
hero, pricing, FAQ, and CTA sections.

To find them all, search the `config/` files for `replace me`. Replace each
marked string with real copy; keep the surrounding quotes and commas intact.

### Unmarked defaults to review at handover

These values are deliberately unmarked — they read like real content but are
generic defaults. Review and replace whatever does not match the client:

- **Nav labels** — `siteConfig.nav` in `config/site.ts`: `"Pricing"` →
  `#pricing` and `"FaQs"` → `#faq` (the "FaQs" capitalization is as-is).
- **Social links** — `siteConfig.socials`: a single GitHub entry with
  `href: "#"`. Put the real profile URL in place of `#`, or remove the entry.
- **Pricing cards** — the pricing section's `cards` in `config/site.ts`:
  names `"Starter"` ($9/month), `"Pro"` ($29/month, highlighted via
  `recommended: true`), and `"Enterprise"` (price `"Custom"`), each with a
  generic description and feature list.
- **FAQ questions** — the faq section's `items`: "What is this product?",
  "How do I get started?", "Can I change my plan later?", "Do you offer
  refunds?", "How can I contact support?" (the answers are marked
  placeholders; the questions themselves are defaults).
- **Footer link groups** — `siteConfig.footerLinkGroups` is currently empty
  (`[]`).
- **Also worth a look:**
  - Hero badge (`"New"`) and CTA buttons (`"Get started"` → `#cta`,
    `"Learn more"` → `#`) in `config/site.ts`.
  - The CTA section's privacy note ("We do not spam, only gives what you opt
    in and what you want") in `config/site.ts`.
  - `identity` (site name, description, URL) in `config/site.ts` — real
    values, but confirm they match the actual site.
  - Header logo label (`"Taququr"`) and action button (`"Get started"` →
    `#cta`) in `config/header.ts`.
  - Footer actions (`"Back to top"` → `#top`) and copyright ("© 2026
    Taququr", year 2026) in `config/footer.ts`.

## 4. Add, remove, or reorder sections

The page body is the `sections` array in `config/site.ts`, rendered top to
bottom in array order. Each entry has a `content.type` — one of `hero`,
`pricing`, `faq`, `cta` — plus that section's content.

- **Reorder:** move entries within `sections`.
- **Remove:** delete an entry.
- **Add:** duplicate an entry of an existing type and edit it — or uncomment
  one of the two alternative CTA variants included in the file (`mainstream`
  and `contact`, both commented out) in place of the active `email-capture`
  one.

Two structural rules are enforced by `lib/validate-sections.ts` — checked in
development, so a malformed config fails loudly in `bun run dev` but can never
take down production:

1. The **first** section must be `hero`.
2. The **last** section must be `cta`.

(And the array must not be empty.)

The section-type → component mapping lives in `components/sections/index.ts`;
ordinary content edits never touch it.

## 5. Theme (light / dark)

The site ships with light and dark themes via `next-themes`. The provider is
wired in `app/layout.tsx` (through `components/theme-provider.tsx`) with
`defaultTheme="system"`, so the site follows the visitor's OS setting by
default. The theme switch button lives in the **header only** —
`showThemeToggle: true` in `config/header.ts`; the footer intentionally has
no toggle.

## 6. What ships in this folder

- `@taququr/ui`, the site's UI component library, is **vendored** under
  `vendor/taququr-ui` and wired in `package.json` as
  `"@taququr/ui": "file:./vendor/taququr-ui"`. `bun install` reads it straight
  from this folder — no registry access, login, or token required.
- **No `.npmrc` ships** in this folder — there is nothing to authenticate
  against.
- The handover export copies the whole app folder except `node_modules/`,
  `.next/`, and `.turbo/` — so everything here, including this guide, ships
  as-is.

## 7. Deploy

Deployment steps live in [README.md](./README.md) under **"Deploy on
Vercel"**: import the project into Vercel, accept the auto-detected Next.js
build settings, deploy. **No environment variables are required** — the app
has no API routes and no external services.

## 8. Re-shoot the social preview (OG) image after the copy pass

`public/og-image.png` (1200×630) is the preview image shown when the site is
shared on social media and messaging apps. It was generated from a screenshot
taken before the real copy landed, and it is already wired into the page
metadata (`app/layout.tsx`) — regenerating the file is all that is needed.
Once the placeholder copy has been replaced, re-shoot and regenerate it
(requires ImageMagick, i.e. the `magick` command, v7):

1. Run the site (`bun run dev`) with the new copy and capture a **full-width**
   screenshot of the top of the homepage.
2. Save the screenshot to a local path — e.g. `assets-source/` (the monorepo's
   gitignored, never-shipped source-art folder), or anywhere convenient.
3. Run the ImageMagick pipeline against it. From the monorepo root, with the
   source screenshot at its current location, the command that produced the
   current image looks like this:

   ```bash
   magick "assets-source/Screenshot 2026-12-25 173044.png" \
     -crop 1901x998+0+0 -resize "1200x630!" \
     apps/landing-page-taququr/public/og-image.png
   ```

   For the re-shoot, run the same pipeline against the new screenshot — swap
   the source path and keep the crop consistent with a full-width capture. The
   crop takes the top strip of the image at its full width, sized to the
   1200×630 target ratio (for the original 1901 px-wide capture that strip is
   998 px tall — `floor(1901 × 630 / 1200)`):

   ```bash
   magick "assets-source/<new-screenshot>.png" \
     -crop 1901x998+0+0 -resize "1200x630!" \
     apps/landing-page-taququr/public/og-image.png
   ```

   If the new screenshot has a different width `W`, crop the top strip
   `W × floor(W × 630 / 1200)` px instead — e.g. a 1440 px-wide capture →
   `-crop 1440x756+0+0`. In the standalone handover folder, run the same
   command from this folder with `public/og-image.png` as the output path.
4. Verify the result: `magick identify apps/landing-page-taququr/public/og-image.png`
   (or `public/og-image.png` from the app folder) must report `1200x630`.
