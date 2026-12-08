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
export type SectionType = "hero" | "cta";

/** Placeholder content for the hero section (Task 5 refines this). */
export interface HeroContent {
  type: "hero";
  badge?: string;
  headline: string;
  subheadline?: string;
  ctas?: { label: string; href: string; variant?: "primary" | "secondary" }[];
  media?: string;
}

/** Placeholder content for the CTA section (Task 6 refines this). */
export interface CtaContent {
  type: "cta";
  headline: string;
  subtext?: string;
  buttons?: { label: string; href: string; variant?: "primary" | "secondary" }[];
}

/** Discriminated union of all section content shapes. */
export type SectionContent = HeroContent | CtaContent;

/**
 * Header config (chrome) — Task 4.
 *
 * The `Header` component is rendered from the page layout (not from
 * `config.sections`) and is driven entirely by a single `HeaderConfig`
 * object: one component, every variant and behavior selected from config.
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

export interface DesktopHeaderConfig {
  variant: "bar-full" | "bar-contained" | "floating-card" | "logo-centered" | "transparent" | "border-only";
  behavior?: "fixed" | "follow-user";
  roundness?: HeaderRoundness;
}

export interface MobileHeaderConfig {
  pattern: "overlay" | "dropdown";
  direction?: "up" | "right";
}

export interface HeaderConfig {
  /** Shared content (used by both desktop and mobile). */
  logo: HeaderLogo;
  navLinks: HeaderNavLink[];
  actions?: HeaderAction[];
  /** Render the theme toggle. Default false. */
  showThemeToggle?: boolean;

  desktop: DesktopHeaderConfig;
  mobile: MobileHeaderConfig;
}

/**
 * Every section component accepts the full `SectionContent` union and narrows
 * on `content.type` internally. This keeps the registry a plain
 * `Record<SectionType, SectionComponent>` while still giving each component
 * access to its exact props.
 */
export type SectionComponent = ComponentType<{ content: SectionContent }>;

/** Maps every known section type to its component. */
export type SectionRegistry = Record<SectionType, SectionComponent>;
