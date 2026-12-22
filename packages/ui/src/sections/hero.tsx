"use client";

import * as React from "react";
import { motion, type Variants } from "framer-motion";
import { Star } from "lucide-react";

import { Badge } from "../components/badge";
import { Button } from "../components/button";
import { Heading, Paragraph } from "../components/typography";
import { SECTION_CONTAINER } from "../lib/layout";
import { cn } from "../lib/utils";
import { HeroOverlay } from "./hero-overlay";
import { HeroPattern } from "./hero-patterns";
import { HeroProcedural, useScheme } from "./hero-procedural";
import type {
  HeroBackground,
  HeroContent,
  HeroLayout,
  HeroSlogan,
  HeroSloganColor,
  HeroSocialProof,
  HeroVisual,
  SectionContent,
} from "./types";

/** Resolve one slogan color for the active scheme. Returns `undefined` when
 * the value — or that scheme's side — is omitted, so the caller leaves the
 * element unstyled and the theme-token class applies. */
function resolveSloganColor(value: HeroSloganColor | undefined, scheme: "light" | "dark"): string | undefined {
  if (value == null) return undefined;
  if (typeof value === "string") return value;
  return value[scheme];
}

/* ------------------------------------------------------------------ */
/* Hooks                                                                */
/* ------------------------------------------------------------------ */

/** Tracks the user's `prefers-reduced-motion` setting (live). */
function usePrefersReducedMotion(): boolean {
  const [prefersReduced, setPrefersReduced] = React.useState(false);

  React.useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReduced(mediaQuery.matches);

    const onChange = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mediaQuery.addEventListener("change", onChange);
    return () => mediaQuery.removeEventListener("change", onChange);
  }, []);

  return prefersReduced;
}

/* ------------------------------------------------------------------ */
/* Entrance animation                                                   */
/* ------------------------------------------------------------------ */

/**
 * Staggered entrance for the hero.
 *
 * The slogan container staggers its own children (badge → headline →
 * subheadline → CTA) so they cascade in; the visual block animates in as a
 * single item. When `prefers-reduced-motion` is set, the animation is skipped
 * entirely and content renders in its final state (no motion, no stagger).
 */
const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

/** Motion props for the slogan container (respects reduced motion). */
function useContainerMotion(reducedMotion: boolean) {
  return React.useMemo(
    () =>
      reducedMotion
        ? { initial: false, animate: false }
        : { initial: "hidden", animate: "visible", variants: containerVariants },
    [reducedMotion],
  );
}

/** Motion props for a single animated block (respects reduced motion). */
function useItemMotion(reducedMotion: boolean) {
  return React.useMemo(
    () => (reducedMotion ? { initial: false, animate: false } : { variants: itemVariants }),
    [reducedMotion],
  );
}

/**
 * Renders the hero background layer.
 *
 * `solid` / `image` / `video` are fully implemented. `image` and `video`
 * reuse the shared {@link HeroOverlay} tint so a bright photo is dampened
 * consistently. `video` shows its `poster` (instead of autoplaying) when
 * `prefers-reduced-motion` is set and a poster is available.
 *
 * `svg-pattern` renders a repeating SVG pattern (part D) and `procedural`
 * renders an animated aurora / mesh-gradient / noise backdrop (part E).
 * `interactive` falls back to the theme background until part F is done.
 */
function HeroBackground({ background, reducedMotion }: { background?: HeroBackground; reducedMotion: boolean }) {
  const bg = background ?? { type: "solid" as const };

  switch (bg.type) {
    case "solid":
      return (
        <div
          data-slot="hero-background"
          data-variant="solid"
          aria-hidden
          className="absolute inset-0 bg-background"
          style={bg.color ? { backgroundColor: bg.color } : undefined}
        />
      );

    case "image":
      return (
        <div data-slot="hero-background" data-variant="image" aria-hidden className="absolute inset-0 overflow-hidden">
          <img
            src={bg.src}
            alt={bg.alt ?? ""}
            loading="eager"
            decoding="async"
            className="h-full w-full object-cover"
          />
          <HeroOverlay preset={bg.overlay} />
        </div>
      );

    case "video": {
      const showPoster = reducedMotion && !!bg.poster;
      return (
        <div data-slot="hero-background" data-variant="video" aria-hidden className="absolute inset-0 overflow-hidden">
          {showPoster ? (
            <img src={bg.poster} alt="" className="h-full w-full object-cover" />
          ) : (
            <video
              src={bg.src}
              poster={bg.poster}
              autoPlay
              muted
              loop
              playsInline
              className="h-full w-full object-cover"
            />
          )}
          <HeroOverlay preset={bg.overlay} />
        </div>
      );
    }

    case "svg-pattern":
      // `color` falls back to the theme's foreground token when omitted.
      return (
        <div
          data-slot="hero-background"
          data-variant="svg-pattern"
          aria-hidden
          className="absolute inset-0 overflow-hidden bg-background"
          style={bg.backgroundColor ? { backgroundColor: bg.backgroundColor } : undefined}
        >
          <HeroPattern
            pattern={bg.pattern}
            color={bg.color ?? "var(--foreground)"}
            opacity={bg.opacity}
            position={bg.position}
          />
        </div>
      );

    case "procedural":
      return (
        <div
          data-slot="hero-background"
          data-variant="procedural"
          aria-hidden
          className="absolute inset-0 overflow-hidden bg-background"
        >
          <HeroProcedural effect={bg.effect} palette={bg.palette} speed={bg.speed} reducedMotion={reducedMotion} />
        </div>
      );

    default:
      // Future variants (interactive) render their own layer here once
      // implemented; fall back to the theme background.
      return (
        <div
          data-slot="hero-background"
          data-variant={bg.type}
          aria-hidden
          className="absolute inset-0 bg-background"
        />
      );
  }
}

/**
 * The slogan cluster: badge + headline + subheadline + CTA buttons +
 * optional social proof.
 */
function HeroSlogan({
  slogan,
  layout,
  reducedMotion,
}: {
  slogan: HeroSlogan;
  layout: HeroLayout;
  reducedMotion: boolean;
}) {
  const containerMotion = useContainerMotion(reducedMotion);
  const itemMotion = useItemMotion(reducedMotion);

  const scheme = useScheme();
  const colors = slogan.colors;
  const headlineStyle = { color: resolveSloganColor(colors?.headline, scheme) };
  const subheadlineStyle = { color: resolveSloganColor(colors?.subheadline, scheme) };
  const badgeStyle = {
    color: resolveSloganColor(colors?.badgeText, scheme),
    backgroundColor: resolveSloganColor(colors?.badgeBackground, scheme),
    borderColor: resolveSloganColor(colors?.badgeBorder, scheme),
  };

  return (
    <motion.div
      data-slot="hero-slogan"
      data-layout={layout}
      className={cn(
        "flex flex-col items-center gap-5 text-center data-[layout=left]:items-start data-[layout=left]:text-left",
        layout === "split" && "md:flex-1",
      )}
      {...containerMotion}
    >
      {slogan.badge && (
        <motion.div {...itemMotion}>
          <Badge variant="sky" data-slot="hero-badge" style={badgeStyle}>
            {slogan.badge}
          </Badge>
        </motion.div>
      )}

      <motion.div {...itemMotion}>
        <Heading level="h1" data-slot="hero-headline" className="max-w-3xl text-4xl md:text-6xl" style={headlineStyle}>
          {slogan.headline}
        </Heading>
      </motion.div>

      {slogan.subheadline && (
        <motion.div {...itemMotion}>
          <Paragraph data-slot="hero-subheadline" size="lg" className="max-w-2xl text-balance" style={subheadlineStyle}>
            {slogan.subheadline}
          </Paragraph>
        </motion.div>
      )}

      {slogan.ctas && slogan.ctas.length > 0 && (
        <motion.div {...itemMotion}>
          <div data-slot="hero-ctas" className="flex flex-col gap-3 md:flex-row md:items-center">
            {slogan.ctas.map((cta) => (
              <Button key={cta.href} asChild variant={cta.variant === "secondary" ? "outline" : "default"} size="lg">
                <a href={cta.href}>{cta.label}</a>
              </Button>
            ))}
          </div>
        </motion.div>
      )}

      {slogan.socialProof && (
        <motion.div {...itemMotion}>
          <HeroSocialProof proof={slogan.socialProof} layout={layout} />
        </motion.div>
      )}
    </motion.div>
  );
}

/**
 * Social proof block: logo row, star rating, or a plain text strip — chosen
 * from config. Sits at the bottom of the slogan cluster.
 */
function HeroSocialProof({ proof, layout }: { proof: HeroSocialProof; layout: HeroLayout }) {
  if (proof.kind === "logos") {
    return (
      <div
        data-slot="hero-social-proof"
        data-variant="logos"
        className={cn(
          "flex flex-wrap items-center gap-x-6 gap-y-3",
          layout === "left" ? "justify-start" : "justify-center",
        )}
      >
        {proof.logos.map((logo) => (
          <span key={logo.src} className="inline-flex items-center">
            {logo.href ? (
              <a href={logo.href} className="inline-flex" aria-label={logo.name}>
                <img
                  src={logo.src}
                  alt={logo.name}
                  className="h-6 w-auto opacity-60 grayscale transition-opacity hover:opacity-100 dark:opacity-50 dark:hover:opacity-80"
                />
              </a>
            ) : (
              <img src={logo.src} alt={logo.name} className="h-6 w-auto opacity-60 grayscale dark:opacity-50" />
            )}
          </span>
        ))}
      </div>
    );
  }

  if (proof.kind === "rating") {
    const max = proof.max ?? 5;
    return (
      <div
        data-slot="hero-social-proof"
        data-variant="rating"
        className={cn(
          "flex flex-col gap-1.5",
          layout === "left" ? "items-start text-left" : "items-center text-center",
        )}
      >
        <div className="flex items-center gap-0.5" aria-label={`${proof.score} out of ${max} stars`}>
          {Array.from({ length: max }, (_, i) => (
            <Star
              key={i}
              className={cn("size-4", i < proof.score ? "fill-amber-400 text-amber-400" : "fill-muted text-muted")}
              aria-hidden
            />
          ))}
        </div>
        {proof.caption && (
          <Paragraph size="xs">
            {proof.score.toFixed(1)} / {max} · {proof.caption}
          </Paragraph>
        )}
      </div>
    );
  }

  // text
  return (
    <Paragraph
      size="base"
      data-slot="hero-social-proof"
      data-variant="text"
      className={cn("md:text-sm", layout === "left" ? "text-left" : "text-center")}
    >
      {proof.text}
    </Paragraph>
  );
}

/**
 * The visual block for `split` (or standalone in `left`).
 *
 */
function HeroVisual({ visual, reducedMotion, className }: { visual: HeroVisual; reducedMotion: boolean; className?: string }) {
  const itemMotion = useItemMotion(reducedMotion);

  switch (visual.kind) {
    case "image":
      return (
        <motion.div data-slot="hero-visual" className={className} {...itemMotion}>
          <div className="w-full overflow-hidden rounded-2xl border border-border shadow-md">
            <img
              src={visual.src}
              alt={visual.alt ?? ""}
              width={1200}
              height={675}
              className="aspect-video w-full object-cover"
            />
          </div>
        </motion.div>
      );
    case "mockup":
      // Non-functional mockup frame (part G) — placeholder for now.
      return (
        <motion.div data-slot="hero-visual" data-variant="mockup" className={className} {...itemMotion}>
          <div className="flex aspect-video w-full items-center justify-center rounded-2xl border border-dashed border-border bg-muted/40 text-sm text-muted-foreground">
            Mockup (part G)
          </div>
        </motion.div>
      );
  }
}

const LAYOUT_CLASS: Record<HeroLayout, string> = {
  centered: "mx-auto w-fit max-w-3xl items-center text-center",
  left: "items-start text-left",
  split: "flex w-full flex-col items-center gap-10 md:flex-row md:items-center md:gap-16",
};

/* ------------------------------------------------------------------ */
/* Hero                                                                   */
/* ------------------------------------------------------------------ */

/**
 * Config-driven hero section.
 */
export function Hero({ content, className, maxWidth }: { content: SectionContent; className?: string; maxWidth?: string }) {
  const reducedMotion = usePrefersReducedMotion();

  if (content.type !== "hero") {
    console.warn("[Hero] received non-hero content — rendering placeholder only.");
  }

  const hero = content as HeroContent;
  const layout: HeroLayout = hero.layout ?? "centered";

  return (
    <section
      id="hero"
      data-slot="section-hero"
      data-layout={layout}
      className={cn("relative flex w-full overflow-hidden", "py-24 md:py-40", className)}
    >
      {/* Axis 1: background */}
      <HeroBackground background={hero.background} reducedMotion={reducedMotion} />

      {/* Axis 3: layout — where content sits */}
      <div className={cn("relative z-10", SECTION_CONTAINER, maxWidth)}>
        <div className={cn("flex flex-col gap-5", LAYOUT_CLASS[layout])}>
          {hero.slogan && <HeroSlogan slogan={hero.slogan} layout={layout} reducedMotion={reducedMotion} />}

          {layout === "split" && hero.visual && <HeroVisual visual={hero.visual} reducedMotion={reducedMotion} className="md:flex-1" />}

          {layout === "left" && hero.visual && <HeroVisual visual={hero.visual} reducedMotion={reducedMotion} />}
        </div>
      </div>
    </section>
  );
}
