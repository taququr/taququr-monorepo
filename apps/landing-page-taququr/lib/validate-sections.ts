import type { SectionContent } from "@taququr/ui";

/**
 * Structural guard for the section config.
 *
 * Enforces the required landing-page shape:
 * - at least one section
 * - `hero` must be the first section
 * - `cta` must be the last section
 *
 * Throws in development only, so a malformed config fails loudly in dev but
 * can never take down production.
 */
export function validateSections(sections: readonly SectionContent[]): void {
  if (process.env.NODE_ENV !== "development") return;

  if (sections.length === 0) {
    throw new Error(
      "config: `sections` is empty — the landing page needs at least a hero and a cta.",
    );
  }

  const first = sections[0];
  const last = sections[sections.length - 1];

  if (first.type !== "hero") {
    throw new Error(`config: first section must be "hero" (got "${first.type}").`);
  }
  if (last.type !== "cta") {
    throw new Error(`config: last section must be "cta" (got "${last.type}").`);
  }
}
