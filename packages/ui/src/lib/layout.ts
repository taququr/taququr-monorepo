/**
 * Shared layout recipe for body-section content containers.
 *
 * Single source of truth: edit here and every section container that uses
 * it follows (Hero content layer, Pricing, FAQ, CTA — plus the Footer
 * chrome shell, which opts in for consistency).
 *
 * `max-w-7xl` (80rem = 1280px) caps wide viewports while `w-full` keeps
 * narrow viewports fluid. Per-section overrides merge over this via
 * `cn`/twMerge through each section's `maxWidth` prop.
 *
 * Responsive scheme: exactly two states — base (mobile) + one `md:` step;
 * no intermediate tiers (audit 8.5 round 3, Finding 1).
 */
export const SECTION_CONTAINER = "mx-auto w-full max-w-7xl px-4 md:px-8";