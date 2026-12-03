import type { SectionContent } from "./types";
import { cn } from "../lib/utils";

/**
 * Hero placeholder.
 *
 * Accepts the full `SectionContent` union (so it can live in the registry)
 * and narrows on `content.type`. Task 5 replaces this with the real hero
 * layout (badge, headline, subheadline, CTAs, media) and entrance animation.
 */
export function Hero({
  content,
  className,
}: {
  content: SectionContent;
  className?: string;
}) {
  if (content.type !== "hero") {
    console.warn("[Hero] received non-hero content — rendering placeholder only.");
  }

  return (
    <section id="hero" data-slot="section-hero" className={cn("py-16", className)}>
      <p>{content.headline}</p>
    </section>
  );
}
