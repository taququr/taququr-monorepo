"use client";

import * as React from "react";
import { motion, type Variants } from "framer-motion";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../components/accordion";
import { Heading, Paragraph } from "../components/typography";
import { SECTION_CONTAINER } from "../lib/layout";
import { cn } from "../lib/utils";
import type { FaqContent, SectionContent } from "./types";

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
 * Fade/slide-up entrance for the FAQ list — no layout shifts. When
 * `prefers-reduced-motion` is set, motion is skipped entirely and the list
 * renders in its final state.
 */
const listVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: 0.1, ease: "easeOut" },
  },
};

/* ------------------------------------------------------------------ */
/* Section                                                              */
/* ------------------------------------------------------------------ */

/**
 * Config-driven FAQ section: centered heading + optional subheading + a
 * collapsible question/answer list built on the Shadcn/ui Accordion
 * component (single-open, every item closable via `collapsible`). Open/close
 * motion is CSS height animation (`animate-accordion-down/up` from
 * tw-animate-css) driven by the Radix `data-state` attributes; the list
 * entrance is framer-motion and respects `prefers-reduced-motion`.
 *
 * Accessibility (aria-expanded / aria-controls, ArrowUp/Down/Home/End) comes
 * from Radix natively — nothing here reimplements or interferes with it.
 *
 * Accepts the full `SectionContent` union (so it can live in the registry)
 * and narrows on `content.type`, warning and rendering nothing otherwise.
 */
export function FaqSection({
  content,
  className,
  maxWidth,
}: {
  content: SectionContent;
  className?: string;
  maxWidth?: string;
}) {
  const reducedMotion = usePrefersReducedMotion();

  if (content.type !== "faq") {
    console.warn("[FaqSection] received non-faq content — rendering nothing.");
    return null;
  }

  return (
    <section
      id="faq"
      data-slot="section-faq"
      className={cn("w-full py-16 md:py-24", className)}
    >
      <div className={cn(SECTION_CONTAINER, maxWidth)}>
        <div className="flex flex-col items-center gap-4 text-center">
          <Heading level="h2" data-slot="faq-heading" className="max-w-2xl">
            {content.heading}
          </Heading>
          {content.subheading && (
            <Paragraph
              size="lg"
              data-slot="faq-subheading"
              className="max-w-xl text-balance text-muted-foreground"
            >
              {content.subheading}
            </Paragraph>
          )}
        </div>

        <motion.div
          data-slot="faq-list"
          className="mx-auto mt-12 w-full"
          {...(reducedMotion
            ? { initial: false, animate: false }
            : {
                initial: "hidden",
                animate: "visible",
                variants: listVariants,
              })}
        >
          <Accordion type="single" collapsible className="flex flex-col gap-3">
            {content.items.map((item, index) => (
              <AccordionItem
                key={`faq-${index}`}
                value={`faq-${index}`}
                data-slot="faq-item"
                className="rounded-lg border border-border bg-card last:border-b shadow-md"
              >
                <AccordionTrigger
                  data-slot="faq-trigger"
                  className="px-5 py-4 text-base hover:no-underline md:text-lg"
                >
                  <span>{item.question}</span>
                </AccordionTrigger>
                <AccordionContent data-slot="faq-answer" className="px-5">
                  <Paragraph size="base">{item.answer}</Paragraph>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
}

export type { FaqContent };
