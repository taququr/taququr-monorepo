"use client";

import * as React from "react";
import { Accordion } from "radix-ui";
import { motion, type Variants } from "framer-motion";
import { ChevronDown } from "lucide-react";

import { Heading, Paragraph } from "../components/typography";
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
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, delay: 0.1, ease: "easeOut" } },
};

/* ------------------------------------------------------------------ */
/* Section                                                              */
/* ------------------------------------------------------------------ */

/**
 * Config-driven FAQ section: centered heading + optional subheading + a
 * collapsible question/answer list built on Radix Accordion (single-open,
 * every item closable via `collapsible`). Content enter/exit is a pure CSS
 * grid-rows height + opacity transition (~200ms) driven by the Radix
 * `data-state` attributes; all motion respects `prefers-reduced-motion`.
 *
 * Accessibility (aria-expanded / aria-controls, ArrowUp/Down/Home/End) comes
 * from Radix natively — nothing here reimplements or interferes with it.
 *
 * Accepts the full `SectionContent` union (so it can live in the registry)
 * and narrows on `content.type`, warning and rendering nothing otherwise.
 */
export function FaqSection({ content, className }: { content: SectionContent; className?: string }) {
  const reducedMotion = usePrefersReducedMotion();

  if (content.type !== "faq") {
    console.warn("[FaqSection] received non-faq content — rendering nothing.");
    return null;
  }

  return (
    <section id="faq" data-slot="section-faq" className={cn("w-full py-16 md:py-24", className)}>
      <div className="mx-auto w-full px-4 sm:px-6 lg:px-8">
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
          className="mx-auto mt-12 max-w-3xl"
          {...(reducedMotion
            ? { initial: false, animate: false }
            : { initial: "hidden", animate: "visible", variants: listVariants })}
        >
          <Accordion.Root type="single" collapsible className="flex flex-col gap-3">
            {content.items.map((item, index) => (
              <Accordion.Item
                key={`faq-${index}`}
                value={`faq-${index}`}
                data-slot="faq-item"
                className="rounded-lg border border-border bg-card"
              >
                {/* `Header` renders the question's semantic heading (`h3`), so
                    the trigger only carries a styled span. */}
                <Accordion.Header data-slot="faq-header">
                  <Accordion.Trigger
                    data-slot="faq-trigger"
                    className="group flex w-full cursor-pointer items-center justify-between gap-4 rounded-t-lg px-5 py-4 text-left text-base font-medium text-foreground outline-none transition-colors hover:bg-muted/50 focus-visible:z-10 focus-visible:ring-3 focus-visible:ring-ring/50 sm:text-lg"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      aria-hidden
                      className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none group-data-[state=open]:rotate-180"
                    />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content
                  data-slot="faq-content"
                  forceMount
                  className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none data-[state=open]:grid-rows-[1fr]"
                >
                  <div className="overflow-hidden opacity-0 transition-opacity duration-200 motion-reduce:transition-none data-[state=open]:opacity-100">
                    <Paragraph size="base" data-slot="faq-answer" className="px-5 pt-1 pb-5">
                      {item.answer}
                    </Paragraph>
                  </div>
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </motion.div>
      </div>
    </section>
  );
}

export type { FaqContent };