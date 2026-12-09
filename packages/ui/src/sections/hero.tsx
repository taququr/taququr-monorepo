"use client";

import * as React from "react";
import { motion, type Variants } from "framer-motion";

import { Badge } from "../components/badge";
import { Button } from "../components/button";
import { Paragraph } from "../components/typography";
import { cn } from "../lib/utils";
import type { HeroBackground, HeroContent, HeroLayout, HeroSlogan, HeroVisual, SectionContent } from "./types";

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
 */
function HeroBackground({ background }: { background?: HeroBackground }) {
  const bg = background ?? { type: "solid" as const };

  switch (bg.type) {
    case "solid":
      return (
        <div
          data-slot="hero-background"
          aria-hidden
          className="absolute inset-0 bg-background"
          style={bg.color ? { backgroundColor: bg.color } : undefined}
        />
      );
    default:
      // Future variants (image / video / svg-pattern / procedural /
      // interactive) render their own layer here once implemented.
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

  return (
    <motion.div
      data-slot="hero-slogan"
      data-layout={layout}
      className="flex flex-col items-center gap-5 text-center data-[layout=left]:items-start data-[layout=left]:text-left"
      {...containerMotion}
    >
      {slogan.badge && (
        <motion.div {...itemMotion}>
          <Badge variant="sky" data-slot="hero-badge">
            {slogan.badge}
          </Badge>
        </motion.div>
      )}

      <motion.div {...itemMotion}>
        <h1
          data-slot="hero-headline"
          className="max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-5xl sm:leading-none lg:text-6xl"
        >
          {slogan.headline}
        </h1>
      </motion.div>

      {slogan.subheadline && (
        <motion.div {...itemMotion}>
          <Paragraph data-slot="hero-subheadline" size="lg" className="max-w-2xl text-balance">
            {slogan.subheadline}
          </Paragraph>
        </motion.div>
      )}

      {slogan.ctas && slogan.ctas.length > 0 && (
        <motion.div {...itemMotion}>
          <div data-slot="hero-ctas" className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {slogan.ctas.map((cta) => (
              <Button key={cta.href} asChild variant={cta.variant === "secondary" ? "outline" : "default"} size="lg">
                <a href={cta.href}>{cta.label}</a>
              </Button>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

/**
 * The visual block for `split` (or standalone in `left`).
 *
 */
function HeroVisual({ visual, reducedMotion }: { visual: HeroVisual; reducedMotion: boolean }) {
  const itemMotion = useItemMotion(reducedMotion);

  switch (visual.kind) {
    case "image":
      return (
        <motion.div data-slot="hero-visual" {...itemMotion}>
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
        <motion.div data-slot="hero-visual" data-variant="mockup" {...itemMotion}>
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
  split: "grid w-full items-center gap-10 md:grid-cols-2 md:gap-16",
};

/* ------------------------------------------------------------------ */
/* Hero                                                                   */
/* ------------------------------------------------------------------ */

/**
 * Config-driven hero section.
 */
export function Hero({ content, className }: { content: SectionContent; className?: string }) {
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
      className={cn("relative flex w-full overflow-hidden", "py-24 md:py-32 lg:py-40", className)}
    >
      {/* Axis 1: background */}
      <HeroBackground background={hero.background} />

      {/* Axis 3: layout — where content sits */}
      <div className="relative z-10 mx-auto w-full px-4 sm:px-6 lg:px-8">
        <div className={cn("flex flex-col gap-5", LAYOUT_CLASS[layout])}>
          {hero.slogan && <HeroSlogan slogan={hero.slogan} layout={layout} reducedMotion={reducedMotion} />}

          {layout === "split" && hero.visual && <HeroVisual visual={hero.visual} reducedMotion={reducedMotion} />}

          {layout === "left" && hero.visual && <HeroVisual visual={hero.visual} reducedMotion={reducedMotion} />}
        </div>
      </div>
    </section>
  );
}
