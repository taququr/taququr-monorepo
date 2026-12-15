import { Cta, FaqSection, Hero, PricingSection } from "@taququr/ui";
import type { SectionRegistry } from "@taququr/ui";

/**
 * Section registry — maps every known `SectionType` to its component.
 *
 * This is the "core engine" of the section system: the page renderer looks
 * each configured section up here and renders it in order. Registering a new
 * section is just adding a line here (plus its type + component in
 * `@taququr/ui`), never touching the page.
 */
export const sectionRegistry: SectionRegistry = {
  hero: Hero,
  pricing: PricingSection,
  faq: FaqSection,
  cta: Cta,
};
