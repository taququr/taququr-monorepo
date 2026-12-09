import type { SectionContent } from "./types";
import { cn } from "../lib/utils";

/**
 * CTA placeholder.
 *
 * Accepts the full `SectionContent` union (so it can live in the registry)
 * and narrows on `content.type`. Task 6 replaces this with the real CTA band
 * layout (headline, subtext, primary/secondary buttons).
 */
export function Cta({
  content,
  className,
}: {
  content: SectionContent;
  className?: string;
}) {
  if (content.type !== "cta") {
    console.warn("[Cta] received non-cta content — rendering placeholder only.");
    return null;
  }

  return (
    <section id="cta" data-slot="section-cta" className={cn("py-16", className)}>
      <p>{content.headline}</p>
    </section>
  );
}
