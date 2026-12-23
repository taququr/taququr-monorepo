# `@taququr/ui` — Package Spec

Shared UI package for the Taququr monorepo. Provides design tokens, primitives, and landing-page sections consumed by `apps/landing-page-taququr` (and future apps). This file documents the **current state** of `packages/ui/src` — every entry gives a one-line summary followed by a reference table.

---

## 1. Package Overview

One shared library: styled React primitives + config-driven landing sections, built once and consumed via the barrel export and a single Tailwind 4 theme stylesheet.

|           |                                                                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Name      | `@taququr/ui`                                                                                                                               |
| Version   | 0.3.1                                                                                                                                       |
| Entry     | `src/index.ts` (barrel: `components`, `sections`, `lib/layout`, `lib/utils`)                                                                              |
| Build     | `tsup` → CJS + ESM + `.d.ts`; `theme.css` copied to `dist/theme.css`                                                                        |
| Registry  | GitHub Packages (`npm.pkg.github.com/taququr`)                                                                                              |
| Peer deps | `react` / `react-dom` ^19                                                                                                                   |
| Deps      | `class-variance-authority`, `clsx`, `framer-motion`, `lucide-react`, `lucide-brands`, `next-themes`, `radix-ui`, `sonner`, `tailwind-merge` |

### Import surface

```ts
import { Button, buttonVariants, Hero, SectionContent, SectionConfigEntry, cn } from "@taququr/ui";
import "@taququr/ui/theme.css"; // Tailwind 4 tokens + CSS variables
```

### Directory map

```
packages/ui/src/
├── index.ts            # barrel exports
├── theme.css           # Tailwind 4 @theme tokens (colors, radii, fonts)
├── lib/layout.ts       # SECTION_CONTAINER — shared section container recipe
├── lib/utils.ts        # cn() — clsx + tailwind-merge
├── components/         # Primitives (see §3)
└── sections/           # Landing-page sections + shared types (see §4)
```

### Architecture rules

- Components use `cva` variants + `cn()` for styling; interactive primitives wrap Radix (via the `radix-ui` package) and are `"use client"` where needed.
- Sections accept the full `SectionContent` union and narrow on `content.type` internally, so they can all live in one `Record<SectionType, SectionComponent>` registry.
- Section components expose two styling seams: `className` styles the **section root**, `maxWidth` caps the **content container**. Page config entries are `SectionConfigEntry` (`{ content; maxWidth? }`); `maxWidth` merges over the shared `SECTION_CONTAINER` recipe via twMerge, so a later `max-w-*` wins.
- `Header` and `Footer` are **chrome**: rendered from the page layout, not from `config.sections`, and excluded from the `SectionType` union.

---

## 2. Sections (`src/sections`)

Config-driven page sections. Body sections render from `config.sections` via the registry; `Header` / `Footer` are chrome rendered from the layout.

### Header — `header.tsx`

**Status:** implemented · **What it is:** a swappable, config-driven fixed header — one component, every variant selected from `config`.

| Prop                          | Type                                               | Default        | Notes                                                                                           |
| ----------------------------- | -------------------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------- |
| `config`                      | `HeaderConfig`                                     | — _(required)_ | Full chrome config object (see [HeaderConfig](#types--typests))                                 |
| `config.desktop.variant`      | `DesktopHeaderConfig['variant']`                   | —              | `floating-card` \| `bar-full` \| `bar-contained` \| `bar-centered` \| `border-only`             |
| `config.desktop.roundness`    | `HeaderRoundness`                                  | `"lg"`         | Corner radius; `floating-card` only. `"none"` … `"full"`, maps 1:1 to Tailwind radius tokens    |
| `config.desktop.transparency` | `HeaderTransparency`                               | `"medium"`     | Background treatment; bar variants only: `"transparent"` \| `"low"` \| `"medium"` \| `"opaque"` |
| `config.mobile.pattern`       | `"overlay" \| "dropdown"`                          | — _(required)_ | `overlay`: full-screen panel · `dropdown`: popover anchored per desktop variant                 |
| `config.mobile.direction`     | `"up" \| "right"`                                  | `"right"`      | Slide direction; `overlay` only                                                                 |
| `config.logo`                 | `HeaderLogo`                                       | — _(required)_ | `{ name; href?; image? }`                                                                       |
| `config.navLinks`             | `HeaderNavLink[]`                                  | — _(required)_ | Each `{ label; href }`; `href` is a `#section-id` for scroll-spy                                |
| `config.actions`              | `HeaderAction[]`                                   | `[]`           | CTA buttons, rendered as `Button`s (default `size="sm"`)                                        |
| `config.actions[].variant`    | `"default" \| "outline" \| "secondary" \| "ghost"` | `"default"`    | A `Button` variant                                                                              |
| `config.showThemeToggle`      | `boolean`                                          | `false`        | Renders the `ThemeToggle`                                                                       |
| `className`                   | `string`                                           | —              | Applied to the fixed `<header>` wrapper                                                         |

**Behavior notes**

- Chrome — rendered from the page layout, not from `config.sections`.
- Markup: `<header data-slot="header" data-variant={variant} className="fixed inset-x-0 top-0 z-50">`.
- Mobile a11y: the panel is a plain disclosure (WAI-APG) — `aria-expanded` on the trigger, no `role="dialog"` / `aria-modal`; body-scroll lock; outside-click / `Esc` close; focus moves into panel on open, restored to trigger on close; honors `prefers-reduced-motion`.
- Nav links (desktop + mobile) carry explicit focus-visible rings — `outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50`, matching `Button` / `Input`.
- Skip link: the root layout renders a `Skip to content` link as the first child of `<body>`, targeting `#main` (the page's `<main>` element).
- Scroll-spy (IntersectionObserver) highlights the active nav link; missing anchor targets are ignored.
- `bar-full` spans full viewport; `bar-contained`, `border-only`, `bar-centered` constrain to `max-w-7xl`.

### Hero — `hero.tsx`

**Status:** implemented (optional `interactive` background not started) · **What it is:** config-driven full-bleed hero — background, content, and layout are three independent config axes, so swapping variants requires no code change.

| Prop                    | Type             | Default             | Notes                                                                                  |
| ----------------------- | ---------------- | ------------------- | -------------------------------------------------------------------------------------- |
| `content`               | `HeroContent`    | — _(req.)_          | Narrows on `content.type === "hero"`; warns in console otherwise                       |
| `content.layout`        | `HeroLayout`     | `"centered"`        | `"centered"` \| `"left"` \| `"split"` (`split` shows `slogan` + `visual` side by side) |
| `content.background`    | `HeroBackground` | `{ type: "solid" }` | See background variants below                                                          |
| `content.slogan`        | `HeroSlogan`     | —                   | `{ badge?; headline; subheadline?; ctas?; socialProof?; colors? }` — rendered by every layout; `colors` = per-scheme slogan text colors (see behavior note below) |
| `content.slogan.ctas[]` | `HeroCta`        | `[]`                | `{ label; href; variant?: "primary" \| "secondary" }`                                  |
| `content.visual`        | `HeroVisual`     | —                   | Mockup or image; used by `split`, ignored by `centered`                                |
| `className`             | `string`         | —                   | Applied to the `<section>` wrapper                                                     |
| `maxWidth`              | `string`         | —                   | Content-width override (e.g. `"max-w-5xl"`); applied to the content container, merged over the shared `SECTION_CONTAINER` default |

**Background variants** (`content.background.type`):

| Type          | Config keys                                                                                                                                          |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `solid`       | `color?`                                                                                                                                             |
| `image`       | `src`, `alt?`, `overlay?: "none" \| "light" \| "medium" \| "dark"`                                                                                   |
| `video`       | `src`, `poster?`, `overlay?` (same preset as `image`)                                                                                                |
| `svg-pattern` | `pattern: "blobs" \| "waves" \| "geometric" \| "dots" \| "grid"`, `color?`, `backgroundColor?`, `opacity?`, `position?: "top" \| "bottom" \| "full"` |
| `procedural`  | `effect: "aurora" \| "mesh-gradient" \| "noise"`, `palette?: { primary; secondary }`, `speed?: "slow" \| "medium" \| "fast"`                         |
| `interactive` | `mode: "particles-2d" \| "object-3d"`, `params?` — **not implemented**; falls back to theme background                                               |

**Behavior notes**

- Markup: `<section id="hero" data-slot="section-hero" data-layout={layout}>` — full-bleed background, `py-24 md:py-40` (two-state scheme, audit 8.5 round 3); the content layer is capped by the shared `SECTION_CONTAINER` recipe (`max-w-7xl`, centered) — the background stays full-bleed.
- Layouts: `centered` / `left` stack the content vertically; `split` is a flex layout — `flex flex-col items-center gap-10 md:flex-row md:items-center md:gap-16` with `md:flex-1` on the slogan and visual (equal halves from `md` up; a wide-content child can claim more than its half).
- Staggered framer-motion entrance; `prefers-reduced-motion` respected (tracked live — animation skipped entirely).
- Slogan `colors` (audit 2026-12-22 · round 2, Finding 1): optional per-scheme text colors for badge/headline/subheadline — `{ headline?; subheadline?; badgeText?; badgeBackground?; badgeBorder? }`, each a `HeroSloganColor` (`string | { light?: string; dark?: string }`). Resolved against the active scheme via the shared mounted-gated `useScheme` (same hook the mesh palette uses) and applied as inline styles; an omitted side or field sets no inline style, so the theme-token class applies — configs without `colors` render exactly as before.
- Social proof (`content.slogan.socialProof`) is one of: logos · rating (`score`, `max?`, `caption?`) · text.

### Cta — `cta.tsx`

**Status:** implemented · **What it is:** final-call CTA band before the footer — one shared container/spacing system, three variants selected by the `variant` discriminator.

| Prop              | Type                                           | Default    | Notes                                                                           |
| ----------------- | ---------------------------------------------- | ---------- | ------------------------------------------------------------------------------- |
| `content`         | `CtaContent`                                   | — _(req.)_ | Narrows on `content.type === "cta"`, then on `content.variant`; warns otherwise |
| `content.variant` | `"mainstream" \| "email-capture" \| "contact"` | — _(req.)_ | Selects the layout below                                                        |
| `className`       | `string`                                       | —          | Applied to the `<section>` wrapper                                              |
| `maxWidth`        | `string`                                       | —          | Content-width override (e.g. `"max-w-5xl"`); applied to the content container, merged over the shared `SECTION_CONTAINER` default |

**Variant configs** (`content.*` fields by `variant`):

| Variant         | Fields                                                                                                                                       |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `mainstream`    | `catchphrase` · `subCatchphrase?` · `button: { label; href; variant? }` (primary) · `secondaryButton?` (defaults to `"outline"`)             |
| `email-capture` | `headline` · `subtext?` · `placeholder?` (default `"you@example.com"`) · `submitLabel?` (default `"Subscribe"`) · `privacyNote?`             |
| `contact`       | `headline` · `subtext?` · `methods[]: { label; href; icon?: "mail" \| "phone" \| "message-circle" }` — at least one required (type-enforced) |

**Behavior notes**

- Markup: `<section id="cta" data-slot="section-cta" data-variant={variant}>` — bordered top, `bg-muted/50`, `py-12 md:py-16`; content container capped by the shared `SECTION_CONTAINER` recipe (`max-w-7xl`), inner content column `max-w-3xl` centered.
- `mainstream`: primary CTA is an `asChild` link; stacks on mobile, row from `sm`.
- `email-capture`: **UI-only** client-side validation (no network call); idle → submitting → success/error via `aria-live`. The simulated submit handler is the seam for the real endpoint.
- Success-state color: `text-emerald-700` (light) / `text-emerald-400` (dark) — emerald-600 on light `bg-muted/50` measures 3.51:1, below WCAG AA normal-text 4.5:1; emerald-700 reaches 5.14:1, and dark emerald-400 (8.87:1) is unchanged (plan 11.6 · decision 7).
- `contact`: each method renders as an `asChild` button (`mailto:` / `tel:` / https) with its optional lucide icon.
- Present in the section registry and in `config/site.ts` — variant selectable from config.

### PricingSection — `pricing.tsx`

**Status:** implemented · **What it is:** config-driven pricing section — centered heading plus a responsive flex layout of plan cards (`1 → 2 → 3` columns).

| Prop                 | Type                  | Default    | Notes                                                    |
| -------------------- | --------------------- | ---------- | -------------------------------------------------------- |
| `content`            | `PricingContent`      | — _(req.)_ | Narrows on `content.type === "pricing"`; warns otherwise |
| `content.heading`    | `string`              | — _(req.)_ | Section heading, rendered as `h2`                        |
| `content.subheading` | `string`              | —          | Muted supporting line under the heading                  |
| `content.cards`      | `PricingCardConfig[]` | — _(req.)_ | See card config below                                    |
| `className`          | `string`              | —          | Applied to the `<section>` wrapper                       |
| `maxWidth`           | `string`              | —          | Content-width override (e.g. `"max-w-5xl"`); applied to the content container, merged over the shared `SECTION_CONTAINER` default |

**Card config** (`content.cards[]`, `PricingCardConfig`):

| Field         | Type               | Default    | Notes                                                                                                          |
| ------------- | ------------------ | ---------- | -------------------------------------------------------------------------------------------------------------- |
| `name`        | `string`           | — _(req.)_ | Plan name, rendered as `h3`                                                                                    |
| `price`       | `number \| string` | — _(req.)_ | Numbers render as-is; strings allow free-form labels ("Free", "Custom")                                        |
| `currency`    | `string`           | —          | Symbol/code before the price, e.g. `"$"`; omit for custom pricing                                              |
| `period`      | `string`           | —          | Billing period after the price, e.g. `"/month"`                                                                |
| `description` | `string`           | —          | Short plan description under its name                                                                          |
| `features`    | `string[]`         | — _(req.)_ | Feature bullets rendered with `Check` icons                                                                    |
| `cta`         | `{ label; href }`  | —          | Card CTA button; `href` can be a URL or `#anchor`. Omit for no action                                          |
| `recommended` | `boolean`          | `false`    | Emphasis: ring + shadow + "Recommended" badge; CTA defaults to `default` (recommended) or `outline` (standard) |

**Behavior notes**

- Markup: `<section id="pricing" data-slot="section-pricing">` — content container capped by the shared `SECTION_CONTAINER` recipe (`max-w-7xl`, centered), `py-16 md:py-24`.
- Header: centered `h2` + optional muted subheading (`Paragraph`, max-w-xl centered).
- Cards: `flex flex-wrap gap-6` container; each card wrapper carries `grow basis-full md:basis-[calc(33.33%-1rem)]` — two-state scheme (audit 8.5 round 3, Finding 2): stacked full-width on mobile, three-across at `md`+ (4+ cards: third row grows full-width). The basis is gap-aware — percentage `basis-*` resolves against the container *without* subtracting gaps, so each card sheds one gap's share (2 × `gap-6` ÷ 3 = 1rem): 3 × (33.33% − 1rem) + 2 × 1.5rem = exactly 100% → no premature wrap. `grow` keeps cards growing into leftover space (no dead tracks); equal row heights via cross-axis stretch + the card's `h-full`.
- Recommended card: `border-primary/40 shadow-lg ring-2 ring-primary/50` + `Badge variant="sky"` "Recommended" pill.
- Motion: staggered fade/slide-up entrance (`staggerChildren: 0.08`); `prefers-reduced-motion` respected.
- Present in the section registry (`sectionRegistry.pricing`) and in `config/site.ts`.

### FaqSection — `faq.tsx`

**Status:** implemented · **What it is:** config-driven FAQ section — single-open **Shadcn/ui** Accordion (`components/accordion.tsx`) in a centered column.

| Prop                 | Type         | Default    | Notes                                                |
| -------------------- | ------------ | ---------- | ---------------------------------------------------- |
| `content`            | `FaqContent` | — _(req.)_ | Narrows on `content.type === "faq"`; warns otherwise |
| `content.heading`    | `string`     | — _(req.)_ | Section heading, rendered as `h2`                    |
| `content.subheading` | `string`     | —          | Muted supporting line under the heading              |
| `content.items`      | `FaqItem[]`  | — _(req.)_ | `{ question; answer }` pairs                         |
| `className`          | `string`     | —          | Applied to the `<section>` wrapper                   |
| `maxWidth`           | `string`     | —          | Content-width override (e.g. `"max-w-5xl"`); applied to the content container, merged over the shared `SECTION_CONTAINER` default |

**Behavior notes**

- Markup: `<section id="faq" data-slot="section-faq">` — content container capped by the shared `SECTION_CONTAINER` recipe (`max-w-7xl`, centered), `py-16 md:py-24`.
- Header: centered `h2` + optional subheading (same pattern as PricingSection).
- Accordion: shared `Accordion` component (shadcn/ui, `components/accordion.tsx`) with `type="single" collapsible`, `max-w-3xl` centered column.
- Item styling: rounded border card (`bg-card border-border`) via per-section `className` override; trigger gets `px-5 py-4`, `hover:no-underline`; chevron rotation comes from the component's `[&[data-state=open]>svg]:rotate-180`.
- Animation: open/close is CSS height animation via `animate-accordion-down` / `animate-accordion-up` (keyframes ship with `tw-animate-css@1.4.0`, imported in the app's `globals.css` — no `theme.css` entry needed); list entrance via framer-motion.
- Answer text renders through `Paragraph size="base"` (typography matches Pricing/FAQ conventions).
- A11y: Radix provides keyboard nav (ArrowUp/Down/Enter/Space), `aria-expanded`/`aria-controls`, focus management for free.
- Present in the section registry (`sectionRegistry.faq`) and in `config/site.ts`.

### Footer — `footer.tsx`

**Status:** implemented · **What it is:** config-driven chrome footer with two layout variants — driven entirely by a `FooterConfig` object.

| Prop                | Type                     | Default    | Notes                                                                       |
| ------------------- | ------------------------ | ---------- | --------------------------------------------------------------------------- |
| `config`            | `FooterConfig`           | — _(req.)_ | Full chrome config object (type family below)                               |
| `config.variant`    | `"minimal" \| "sitemap"` | — _(req.)_ | Selects the layout                                                          |
| `config.brand`      | `FooterBrand`            | —          | `{ name; href?; image? }` — rendered in both variants                       |
| `config.linkGroups` | `FooterLinkGroup[]`      | —          | Titled link columns; sitemap variant                                        |
| `config.socials`    | `FooterSocial[]`         | —          | `{ icon; label; href }` — usable in either variant                          |
| `config.actions`    | `FooterAction[]`         | —          | `{ label; href }` — minimal-variant right-side slot                         |
| `config.copyright`  | `{ text?; year? }`       | auto       | Default `© <year> <brand.name>`; `text` overrides the line, `year` the year |
| `className`         | `string`                 | —          | Applied to the outer `<footer>` wrapper                                     |

**Behavior notes**

- Chrome — rendered from the layout, not `config.sections`; excluded from `SectionType` / registries, mirroring `Header`.
- Markup: `<footer data-slot="footer" data-variant={variant}>` landmark; inner wrappers carry `data-slot` hooks for styling without structural changes.
- Shell container uses the shared `SECTION_CONTAINER` recipe (capped `max-w-7xl`, centered) so footer chrome aligns with the body sections.
- `minimal`: brand block left, `actions` (as `Button`s) and/or `socials` right; row from `md` up.
- `sitemap`: optional header + titled link-column wall + copyright bar. The wall is `flex flex-col gap-y-8 md:flex-row md:flex-wrap md:gap-x-6` with `md:flex-1` columns — one column below `md`, four equal columns from `md` up; extra groups wrap onto new rows.
- Socials: 17-key icon map from `lucide-brands@^1.2.0`; icons `aria-hidden`, anchors carry `aria-label` + focus-visible ring.
- Gotcha: `lucide-brands` exports no `XIcon` — the `"twitter"` config key maps to the `Twitter` component; `"chrome"` is an alias of `Chromium`.
- Auto-year is hydration-safe (mounted-state effect); focus-visible rings on all raw anchors match `Button`; brand-block images use `alt=""`.
- Config instance: `apps/landing-page-taququr/config/footer.ts` — currently a placeholder.

---

## 3. Components (`src/components`)

Reusable primitives. Styling via `cva` + `cn()`; interactive ones wrap Radix and are `"use client"`.

### Button — `button.tsx`

**What it is:** polymorphic button that renders `<button>` or delegates to a child via `asChild`.

| Prop      | Type                                                                               | Default   | Notes                                |
| --------- | ---------------------------------------------------------------------------------- | --------- | ------------------------------------ |
| `variant` | `default` \| `outline` \| `secondary` \| `ghost` \| `destructive` \| `link`        | `default` |                                      |
| `size`    | `default` \| `xs` \| `sm` \| `lg` \| `icon` \| `icon-xs` \| `icon-sm` \| `icon-lg` | `default` | `icon*` variants are square          |
| `asChild` | `boolean`                                                                          | `false`   | Renders as child (Radix `Slot.Root`) |

Also exports `buttonVariants` (the `cva` definition) for class reuse.

### Badge — `badge.tsx`

**What it is:** inline label/badge (`<span>` or slot via `asChild`).

| Prop      | Type                                                                                 | Default   | Notes                           |
| --------- | ------------------------------------------------------------------------------------ | --------- | ------------------------------- |
| `variant` | `default` \| `secondary` \| `destructive` \| `outline` \| `ghost` \| `sky` \| `link` | `default` | `sky` is a brand accent variant |
| `asChild` | `boolean`                                                                            | `false`   |                                 |

Also exports `badgeVariants`.

### Card — `card.tsx`

**What it is:** card composition — plain `div`s, no Radix.

| Component         | Role                                             |
| ----------------- | ------------------------------------------------ |
| `Card`            | Root container; `size?: "default" \| "sm"`       |
| `CardHeader`      | Header row (title + optional description/action) |
| `CardTitle`       | Title text                                       |
| `CardDescription` | Muted description text                           |
| `CardAction`      | Right-aligned action slot (e.g. a button)        |
| `CardContent`     | Main content area                                |
| `CardFooter`      | Footer bar (bordered, muted background)          |

### Heading / Paragraph — `typography.tsx`

**What it is:** typography primitives with `cva` variants; both support `asChild`.

| Component   | Props                                                                                                                                                                                                                                                      |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Heading`   | `level: "h1"–"h4"` (default `h1`) · `preset` (another level's classes without changing the tag) · `font: sans\|mono` · `weight: light–bold` · `color: foreground\|muted\|primary\|secondary\|accent\|destructive\|success\|warning\|info\|sky` · `asChild` |
| `Paragraph` | `size: xs\|sm\|base\|lg\|xl` (default `base`) + the same `font` / `weight` / `color` as `Heading`                                                                                                                                                          |

**Level scale:** two-state responsive scheme — base (mobile) + one `md:` step, no intermediate tiers (audit 8.5 round 3, Finding 1): h1 `text-3xl md:text-5xl leading-tight md:leading-none scroll-m-20` · h2 `text-2xl md:text-4xl leading-snug scroll-m-16` · h3 `text-xl md:text-3xl leading-snug scroll-m-12` · h4 `text-lg md:text-2xl leading-normal scroll-m-10`. The portfolio app inherits this scale by design.

Also exports `headingVariants` and `paragraphVariants`.

### Input — `input.tsx`

**What it is:** styled `<input>` (h-8, rounded-lg) with standard form styling including `aria-invalid` and `disabled` states.

### Textarea — `textarea.tsx`

**What it is:** styled `<textarea>` (min-h-16) sharing `Input`'s form styling.

### Label — `label.tsx`

**What it is:** Radix `Label.Root` wrapper (`<label>`), text-sm medium weight.

### Field — `field.tsx`

**What it is:** form layout composition (no Radix; `"use client"` due to `useMemo` in `FieldError`).

| Component          | Role                                                                   |
| ------------------ | ---------------------------------------------------------------------- |
| `FieldSet`         | `<fieldset>` wrapper                                                   |
| `FieldLegend`      | `<legend>`; `variant: "legend" \| "label"`                             |
| `FieldGroup`       | Vertical stack of fields                                               |
| `Field`            | Single field; `orientation: vertical \| horizontal \| responsive`      |
| `FieldLabel`       | Label (wraps `Label`)                                                  |
| `FieldTitle`       | Non-label title row                                                    |
| `FieldDescription` | Description text                                                       |
| `FieldError`       | Error list; accepts `errors?: Array<{ message?: string }>` or children |
| `FieldSeparator`   | Divider with optional inline content                                   |
| `FieldContent`     | Content wrapper inside a field                                         |

### Separator — `separator.tsx`

**What it is:** Radix `Separator.Root` wrapper.

| Prop          | Type                       | Default      |
| ------------- | -------------------------- | ------------ |
| `orientation` | `horizontal` \| `vertical` | `horizontal` |
| `decorative`  | `boolean`                  | `true`       |

### Accordion — `accordion.tsx`

**What it is:** vendored shadcn/ui Accordion (`"use client"`) — the single source of truth for accordion styling in this package. Built on the bundled `radix-ui` package; re-exports `AccordionPrimitive` for typing convenience. Hand-added from the shadcn registry (no `components.json` / shadcn CLI in this repo).

| Component          | Notes                                                                                                   |
| ------------------ | ------------------------------------------------------------------------------------------------------- |
| `Accordion`        | Root — pass Radix `type`/`collapsible` etc.                                                              |
| `AccordionItem`    | Item; default class is a flat separator (`border-b last:border-b-0`) — override via `className` for card looks |
| `AccordionTrigger` | Wraps `Radix.Header` (renders the semantic heading) + trigger with a `ChevronDown` that rotates 180° when open; focus-visible ring included |
| `AccordionContent` | Animated panel using `animate-accordion-down` / `animate-accordion-up` (tw-animate-css keyframes); inner `pt-0 pb-4` wrapper; caller `className` merged onto the panel |

Gotchas: the trigger's shadcn default includes `hover:underline` — sections wanting a card/trigger-button look should add `hover:no-underline`. Requires `tw-animate-css` (already in the app) for the height keyframes.

### Dialog — `dialog.tsx`

**What it is:** Radix `Dialog` composition (`"use client"`).

| Component                           | Notes                                                                              |
| ----------------------------------- | ---------------------------------------------------------------------------------- |
| `Dialog`                            | Root                                                                               |
| `DialogTrigger` / `DialogClose`     | Primitives                                                                         |
| `DialogPortal`                      | Portal                                                                             |
| `DialogOverlay`                     | Blurred backdrop                                                                   |
| `DialogContent`                     | Centered panel; `showCloseButton?: boolean` (default `true`) renders an X `Button` |
| `DialogHeader` / `DialogFooter`     | Layout wrappers; `DialogFooter` also supports `showCloseButton`                    |
| `DialogTitle` / `DialogDescription` | Title/description primitives                                                       |

### AlertDialog — `alert-dialog.tsx`

**What it is:** Radix `AlertDialog` composition (`"use client"`). Same shape as `Dialog`, plus:

| Component            | Notes                                                                     |
| -------------------- | ------------------------------------------------------------------------- |
| `AlertDialogMedia`   | Optional icon/media slot in the header                                    |
| `AlertDialogAction`  | Action button; `variant` / `size` pick from `Button` (defaults `default`) |
| `AlertDialogCancel`  | Cancel button; defaults to `variant="outline"`                            |
| `AlertDialogContent` | `size?: "default" \| "sm"`                                                |

### Toaster — `sonner.tsx`

**What it is:** `sonner` wrapper (`"use client"`). Reads the active theme from `next-themes`; maps success/info/warning/error/loading to `lucide-react` icons.

| Export    | Notes                                             |
| --------- | ------------------------------------------------- |
| `Toaster` | Drop into the root layout; accepts `ToasterProps` |
| `toast`   | Re-export of `sonner`'s `toast` API               |

### ThemeToggle — `theme-toggle.tsx`

**What it is:** theme switcher (`"use client"`) — ghost icon button toggling light/dark via `next-themes` `useTheme()` with an animated sun/moon icon swap. No props.

---

## 4. Lib — `lib/`

### `lib/utils.ts`

**What it is:** shared class-merge helper used by every component.

| Export | Notes                                                              |
| ------ | ------------------------------------------------------------------ |
| `cn`   | `twMerge(clsx(...))` — class merge helper used by every component. |

### `lib/layout.ts`

**What it is:** shared layout recipe for body-section content containers — the single source of truth for section width/padding.

| Export              | Notes                                                              |
| ------------------- | ------------------------------------------------------------------ |
| `SECTION_CONTAINER` | `"mx-auto w-full max-w-7xl px-4 md:px-8"` — caps wide viewports at 1280px while `w-full` keeps narrow ones fluid. Two-state scheme: base (mobile) + one `md:` step, no intermediate tiers (audit 8.5 round 3, Finding 1; enforced by a scoped ESLint rule in `packages/ui`). Used by the Hero content layer, Pricing, FAQ, and CTA containers plus the Footer shell; per-section `maxWidth` overrides merge over it via `cn`/twMerge. |
