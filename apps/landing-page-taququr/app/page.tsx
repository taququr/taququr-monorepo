import { sectionRegistry } from "@/components/sections";
import { validateSections } from "@/lib/validate-sections";
import { siteConfig } from "@/config/site";

// Enforce the required structure (hero first, cta last) in development.
validateSections(siteConfig.sections);

/**
 * Page renderer.
 *
 * Maps `config.sections` through the section registry and renders each
 * section in order. This is the only place that knows *how* to render a
 * section — never *which* sections to render (that lives in config) and
 * never *what* a section looks like (that lives in the registry / components).
 */
export default function Home() {
  return (
    <main id="main" className="flex flex-1 flex-col">
      <div id="top" />
      {siteConfig.sections.map((entry, i) => {
        const Section = sectionRegistry[entry.content.type];

        // Safety net for anything that slips past the type checker: warn
        // and skip rather than crash.
        if (!Section) {
          console.warn(
            `[landing-page] Unknown section type "${entry.content.type}" — skipping.`,
          );
          return null;
        }

        return (
          <Section
            key={`${entry.content.type}-${i}`}
            content={entry.content}
            maxWidth={entry.maxWidth}
          />
        );
      })}
    </main>
  );
}
