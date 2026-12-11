import type { SectionContent } from "./types";
import { Button } from "../components/button";
import { Heading, Paragraph } from "../components/typography";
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
      <Heading level="h2">{content.headline}</Heading>
      {content.subtext && (
        <Paragraph size="lg" className="mt-4">
          {content.subtext}
        </Paragraph>
      )}
      {content.buttons && content.buttons.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-3">
          {content.buttons.map((btn) => (
            <Button key={btn.href} asChild variant={btn.variant === "secondary" ? "outline" : "default"}>
              <a href={btn.href}>{btn.label}</a>
            </Button>
          ))}
        </div>
      )}
    </section>
  );
}
