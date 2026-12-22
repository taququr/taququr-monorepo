import type { ComponentType } from "react";

/**
 * The set of section types that can be rendered in the landing page body.
 *
 * `Header` and `Footer` are *chrome* — they live in the page/layout, not in
 * `config.sections` — so they are intentionally excluded from this union.
 *
 * New section types (e.g. `features`, `testimonials`) are added here as the
 * system grows (see Task 8).
 */
export type SectionType = "hero" | "pricing" | "faq" | "cta";

export type HeroOverlayPreset = "none" | "light" | "medium" | "dark";

export type HeroSvgPattern = "blobs" | "waves" | "geometric" | "dots" | "grid";

export type HeroProceduralEffect = "aurora" | "mesh-gradient" | "noise";

/** A procedural palette color: a single theme-agnostic value, or per-scheme
 * values so the backdrop follows the active theme. */
export type HeroPaletteColor = string | { light: string; dark: string };

export interface HeroProceduralPalette {
  primary: HeroPaletteColor;
  secondary: HeroPaletteColor;
}

export type HeroInteractiveMode = "particles-2d" | "object-3d";

/**
 * The hero background — how the backdrop looks.
 */
export type HeroBackground =
  | { type: "solid"; color?: string }
  | { type: "image"; src: string; alt?: string; overlay?: HeroOverlayPreset }
  | { type: "video"; src: string; poster?: string; overlay?: HeroOverlayPreset }
  | {
      type: "svg-pattern";
      pattern: HeroSvgPattern;
      color?: string;
      backgroundColor?: string;
      opacity?: number;
      position?: "top" | "bottom" | "full";
    }
  | {
      type: "procedural";
      effect: HeroProceduralEffect;
      palette?: HeroProceduralPalette;
      speed?: "slow" | "medium" | "fast";
    }
  | {
      type: "interactive";
      mode: HeroInteractiveMode;
      params?: Record<string, number | string>;
    };

export interface HeroCta {
  label: string;
  href: string;
  variant?: "primary" | "secondary";
}

export type HeroSocialProof =
  | { kind: "logos"; logos: Array<{ name: string; src: string; href?: string }> }
  | { kind: "rating"; score: number; max?: number; caption?: string }
  | { kind: "text"; text: string };

/** A slogan text color: a single theme-agnostic value, or per-scheme values.
 * Either scheme side may be omitted — an omitted side (or an omitted field
 * entirely) falls back to the theme token that would otherwise apply (no
 * inline style is set for it). Unlike {@link HeroPaletteColor} (mesh
 * palette — both sides required), slogan colors may opt a scheme out. */
export type HeroSloganColor = string | { light?: string; dark?: string };

export interface HeroSlogan {
  badge?: string;
  headline: string;
  subheadline?: string;
  ctas?: HeroCta[];
  socialProof?: HeroSocialProof;
  /** Optional per-scheme text colors for the slogan cluster (audit
   * 2026-12-22 · round 2, Finding 1). Unset fields keep their theme-token
   * colors; see {@link HeroSloganColor}. */
  colors?: {
    headline?: HeroSloganColor;
    subheadline?: HeroSloganColor;
    badgeText?: HeroSloganColor;
    badgeBackground?: HeroSloganColor;
    badgeBorder?: HeroSloganColor;
  };
}

export type HeroVisual =
  | {
      kind: "mockup";
      frame?: "browser" | "device" | "none";
      src: string;
      alt?: string;
      ratio?: "16/9" | "4/3" | "1/1";
    }
  | { kind: "image"; src: string; alt?: string };

export type HeroLayout = "centered" | "left" | "split";

/**
 * The hero section content.
 * The content axis is expressed as optional blocks (`slogan` / `visual`)
 * rather than a discriminator, so a `split` layout can show slogan text and
 * a mockup side by side; the layout decides where each block lands.
 */
export interface HeroContent {
  type: "hero";
  /** Default `"centered"`. */
  layout?: HeroLayout;
  /** Default `{ type: "solid" }`. */
  background?: HeroBackground;
  /** Slogan cluster; rendered by every layout. */
  slogan?: HeroSlogan;
  /** Used by `split`; ignored by `centered`, optional for `left`. */
  visual?: HeroVisual;
}

/**
 * A single plan card in the pricing grid. Plain-JSON serializable (no
 * functions), so it can live directly in a config file.
 */
export interface PricingCardConfig {
  /** Plan name, e.g. "Starter". */
  name: string;
  /** Price; numbers render as-is, strings allow free-form labels ("Free", "Custom"). */
  price: number | string;
  /** Currency symbol or code shown before the price, e.g. "$". Omit for custom pricing. */
  currency?: string;
  /** Billing period shown after the price, e.g. "/month". */
  period?: string;
  /** Optional short description of the plan under its name. */
  description?: string;
  /** Feature bullets rendered with check icons. */
  features: string[];
  /** Card CTA button; omit when the plan has no action. `href` can be a URL or `#anchor`. */
  cta?: { label: string; href: string };
  /** Flags the card for emphasis (ring + shadow + "Recommended" badge). */
  recommended?: boolean;
}

/**
 * The pricing section content — a centered heading plus a responsive grid of
 * plan cards. Sits between the hero and the FAQ/CTA band in page order.
 */
export interface PricingContent {
  type: "pricing";
  /** Section heading; rendered as an `h2`. */
  heading: string;
  /** Optional supporting line under the heading (muted). */
  subheading?: string;
  /** Plan cards; rendered in a `1 → 2 → 3` column responsive grid. */
  cards: PricingCardConfig[];
}

/** A single FAQ question/answer pair. */
export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * The FAQ section content. The `Faq` component lands in a later task; the
 * types live here now so the registry and config shapes stay complete and
 * the union keeps compiling.
 */
export interface FaqContent {
  type: "faq";
  /** Section heading; rendered as an `h2`. */
  heading: string;
  /** Optional supporting line under the heading (muted). */
  subheading?: string;
  /** Question/answer pairs. */
  items: FaqItem[];
}

/**
 * A single CTA button. Rendered via `@taququr/ui` `Button` (via `asChild`
 * when linking); `href` can be a URL, a `#anchor`, or `mailto:` / `tel:`.
 */
export interface CtaButton {
  label: string;
  href: string;
  variant?: "default" | "outline" | "secondary" | "ghost"; // Button variant
}

export interface MainstreamCtaContent {
  type: "cta";
  variant: "mainstream";
  /** Required headline. */
  catchphrase: string;
  /** Optional sub-headline. */
  subCatchphrase?: string;
  /** Primary CTA button. */
  button: CtaButton;
  /** Optional secondary button, e.g. "learn more". */
  secondaryButton?: CtaButton;
}

export interface EmailCaptureCtaContent {
  type: "cta";
  variant: "email-capture";
  headline: string;
  subtext?: string;
  /** Email input placeholder. Default: `"you@example.com"`. */
  placeholder?: string;
  /** Submit button label. Default: `"Subscribe"`. */
  submitLabel?: string;
  /** Small print under the form. */
  privacyNote?: string;
}

/** A single contact action rendered by the `contact` variant. */
export interface ContactMethod {
  /** e.g. "Email us". */
  label: string;
  /** `mailto:` / `tel:` / link. */
  href: string;
  /** Optional lucide icon key. */
  icon?: "mail" | "phone" | "message-circle";
}

export interface ContactCtaContent {
  type: "cta";
  variant: "contact";
  headline: string;
  /** Optional subtext / contact prompt. */
  subtext?: string;
  /** Contact actions; at least one required. */
  methods: ContactMethod[];
}

export type CtaContent = MainstreamCtaContent | EmailCaptureCtaContent | ContactCtaContent;

/** Discriminated union of all section content shapes. */
export type SectionContent = HeroContent | PricingContent | FaqContent | CtaContent;

/**
 * The `Header` component is rendered from the page layout (not from
 * `config.sections`) and is driven entirely by a single `HeaderConfig`
 * object: one component, every variant selected from config.
 *
 * The *type* lives here; the *instance* is authored in the app's config
 * folder (e.g. `apps/landing-page-taququr/config/header.ts`) and passed to
 * `<Header />` from the root layout.
 */

export interface HeaderLogo {
  name: string;
  href?: string;
  image?: string;
}

export interface HeaderNavLink {
  label: string;
  href: string;
}

export interface HeaderAction {
  label: string;
  href: string;
  variant?: "default" | "outline" | "secondary" | "ghost";
}

export type HeaderRoundness = "none" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "full";

export type HeaderTransparency = "transparent" | "low" | "medium" | "opaque";

export interface DesktopHeaderConfig {
  variant: "bar-full" | "bar-contained" | "bar-centered" | "floating-card" | "border-only";
  behavior?: "fixed";
  roundness?: HeaderRoundness;
  /** Background treatment for the bar variants (bar-full, bar-contained, bar-centered). Default "medium". */
  transparency?: HeaderTransparency;
}

export interface MobileHeaderConfig {
  pattern: "overlay" | "dropdown";
  direction?: "up" | "right";
}

export interface HeaderConfig {
  logo: HeaderLogo;
  navLinks: HeaderNavLink[];
  actions?: HeaderAction[];
  showThemeToggle?: boolean;
  desktop: DesktopHeaderConfig;
  mobile: MobileHeaderConfig;
}

/**
 * The `Footer` component is rendered from the page layout (not from
 * `config.sections`) and is driven entirely by a single `FooterConfig`
 * object: one component, every variant selected from config. Like the
 * header, it is chrome — deliberately excluded from the `SectionType` /
 * `SectionContent` union.
 *
 * The *type* lives here; the *instance* is authored in the app's config
 * folder (e.g. `apps/landing-page-taququr/config/footer.ts`) and passed to
 * `<Footer />` from the root layout.
 */

export interface FooterBrand {
  /** Product/site name, e.g. "Taququr". */
  name: string;
  /** Home link for the brand block; defaults to the site root when omitted. */
  href?: string;
  /** Logo image URL; mirrors `HeaderLogo.image`. */
  image?: string;
}

export interface FooterLinkGroup {
  /** Column heading, e.g. "Product". Rendered when present. */
  title?: string;
  links: Array<{ label: string; href: string }>;
}

export interface FooterSocial {
  /** Brand key resolved to its `lucide-brands` icon component by the footer. */
  icon: "github" | "twitter" | "linkedin" | "instagram" | "youtube" | "facebook"
      | "slack" | "figma" | "dribbble" | "gitlab" | "twitch" | "trello"
      | "pocket" | "codepen" | "codesandbox" | "chrome" | "framer";
  /** Accessible name, e.g. the platform label for screen readers. */
  label: string;
  href: string;
}

export interface FooterAction {
  label: string;
  /** Any URL; e.g. "#top" for a back-to-top action. */
  href: string;
}

export interface FooterConfig {
  /** Layout variant: compact single-row, or full sitemap with link columns. */
  variant: "minimal" | "sitemap";
  /** Brand block (name/logo); rendered in both variants. */
  brand?: FooterBrand;
  /** Link columns; used by the sitemap variant. */
  linkGroups?: FooterLinkGroup[];
  /** Social icon links; usable in either variant. */
  socials?: FooterSocial[];
  /** Right-side action buttons; minimal-variant slot, e.g. back-to-top. */
  actions?: FooterAction[];
  /** Copyright line; `year` defaults to the current year and is resolved
   * client-side so the markup stays hydration-safe. */
  copyright?: { text?: string; year?: number };
}

/**
 * One entry in the page's `sections` config: the section content plus
 * optional layout-level overrides.
 */
export interface SectionConfigEntry {
  /** The section content (discriminated on `type`). */
  content: SectionContent;
  /** Optional content-width override — a Tailwind max-width class, e.g.
   * `"max-w-5xl"`. Merged over the shared container default (twMerge), so
   * it wins; omit for the default `max-w-7xl`. Applied to the section's
   * content container, not the section root. */
  maxWidth?: string;
}

/**
 * Every section component accepts the full `SectionContent` union and narrows
 * on `content.type` internally. This keeps the registry a plain
 * `Record<SectionType, SectionComponent>` while still giving each component
 * access to its exact props.
 *
 * Sections expose two styling seams: `className` styles the section root
 * element; `maxWidth` caps the section's content container (the channel
 * behind `SectionConfigEntry.maxWidth`).
 */
export type SectionComponent = ComponentType<{
  content: SectionContent;
  /** General styling seam — applied to the section root element. */
  className?: string;
  /** Content-width override — applied to the section's content container
   * (see `SectionConfigEntry.maxWidth`). */
  maxWidth?: string;
}>;

/** Maps every known section type to its component. */
export type SectionRegistry = Record<SectionType, SectionComponent>;
