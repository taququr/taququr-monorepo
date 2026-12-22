"use client";

import * as React from "react";
import { motion, type Variants } from "framer-motion";
import { Check } from "lucide-react";

import { Badge } from "../components/badge";
import { Button } from "../components/button";
import { Heading, Paragraph } from "../components/typography";
import { SECTION_CONTAINER } from "../lib/layout";
import { cn } from "../lib/utils";
import type {
  PricingCardConfig,
  PricingContent,
  SectionContent,
} from "./types";

/* ------------------------------------------------------------------ */
/* Reduced motion                                                       */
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
 * Staggered card entrance: cards cascade in with a fade/slide-up only — no
 * layout shifts. When `prefers-reduced-motion` is set, motion is skipped
 * entirely and cards render in their final state.
 */
const cardContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

const cardItemVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

/* ------------------------------------------------------------------ */
/* Card                                                                 */
/* ------------------------------------------------------------------ */

/**
 * A single plan card. Recommended cards get the emphasis treatment
 * (primary ring + elevated shadow) and an inline "Recommended" pill.
 */
function PricingCard({
  card,
  className,
}: {
  card: PricingCardConfig;
  className?: string;
}) {
  return (
    <div
      data-slot="pricing-card"
      data-recommended={card.recommended ? true : undefined}
      className={cn(
        "relative flex h-full flex-col gap-5 rounded-2xl border border-border bg-card p-6 shadow-md",
        card.recommended &&
          "border-primary/40 shadow-lg ring-1 ring-primary/50",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <Heading level="h3" data-slot="pricing-card-name" className="text-xl">
          {card.name}
        </Heading>
        {card.recommended && (
          <Badge variant="sky" data-slot="pricing-card-recommended-badge">
            Recommended
          </Badge>
        )}
      </div>

      {card.description && (
        <Paragraph
          size="sm"
          data-slot="pricing-card-description"
          className="-mt-3"
        >
          {card.description}
        </Paragraph>
      )}

      <div
        data-slot="pricing-card-price-row"
        className="flex items-baseline gap-1.5"
      >
        {card.currency && (
          <span
            data-slot="pricing-card-currency"
            className="text-lg text-muted-foreground"
          >
            {card.currency}
          </span>
        )}
        <span
          data-slot="pricing-card-price"
          className="text-4xl font-bold tracking-tight text-foreground"
        >
          {card.price}
        </span>
        {card.period && (
          <span
            data-slot="pricing-card-period"
            className="text-sm text-muted-foreground"
          >
            {card.period}
          </span>
        )}
      </div>

      {card.features.length > 0 && (
        <ul data-slot="pricing-card-features" className="flex flex-col gap-2.5">
          {card.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2 text-sm">
              <Check
                aria-hidden
                className="mt-0.5 size-4 shrink-0 text-primary"
              />
              <span className="text-foreground">{feature}</span>
            </li>
          ))}
        </ul>
      )}

      {card.cta && (
        <Button
          asChild
          variant={card.recommended ? "default" : "outline"}
          size="lg"
          className="mt-auto w-full"
        >
          <a href={card.cta.href}>{card.cta.label}</a>
        </Button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                              */
/* ------------------------------------------------------------------ */

/**
 * Config-driven pricing section: centered heading + optional subheading +
 * a responsive plan-card layout (`1 → 2 → 3` columns) with a staggered
 * fade/slide-up entrance that respects `prefers-reduced-motion`.
 *
 * Accepts the full `SectionContent` union (so it can live in the registry)
 * and narrows on `content.type`, warning and rendering nothing otherwise.
 */
export function PricingSection({
  content,
  className,
  maxWidth,
}: {
  content: SectionContent;
  className?: string;
  maxWidth?: string;
}) {
  const reducedMotion = usePrefersReducedMotion();

  if (content.type !== "pricing") {
    console.warn(
      "[PricingSection] received non-pricing content — rendering nothing.",
    );
    return null;
  }

  return (
    <section
      id="pricing"
      data-slot="section-pricing"
      className={cn("w-full py-16 md:py-24", className)}
    >
      <div className={cn(SECTION_CONTAINER, maxWidth)}>
        <div className="flex flex-col items-center gap-4 text-center">
          <Heading level="h2" data-slot="pricing-heading" className="max-w-2xl">
            {content.heading}
          </Heading>
          {content.subheading && (
            <Paragraph
              size="lg"
              data-slot="pricing-subheading"
              className="max-w-xl text-balance text-muted-foreground"
            >
              {content.subheading}
            </Paragraph>
          )}
        </div>

        <motion.div
          data-slot="pricing-grid"
          className="mt-12 flex flex-wrap gap-6"
          {...(reducedMotion
            ? { initial: false, animate: false }
            : {
                initial: "hidden",
                animate: "visible",
                variants: cardContainerVariants,
              })}
        >
          {content.cards.map((card) => (
            <motion.div
              key={card.name}
              className="grow basis-full md:basis-[calc(33.33%-1rem)]"
              {...(reducedMotion ? {} : { variants: cardItemVariants })}
            >
              <PricingCard card={card} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

export type { PricingContent };
