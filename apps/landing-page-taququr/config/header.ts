import type { HeaderConfig } from "@taququr/ui";

/**
 * Header config (chrome).
 *
 * The header is rendered from the root layout, not from `config.sections`,
 * and is driven entirely by this single object: pick any desktop variant,
 * transparency, and mobile pattern here — no component changes required.
 *
 * Swap the values below to restyle the whole header.
 */
export const headerConfig: HeaderConfig = {
  logo: { name: "Taququr", href: "#top" },
  navLinks: [
    { label: "Features", href: "#features" },
    { label: "Pricing", href: "#pricing" },
  ],
  actions: [{ label: "Get started", href: "#cta", variant: "default" }],
  showThemeToggle: true,
  desktop: { variant: "bar-contained", transparency: "opaque" },
  mobile: { pattern: "dropdown", direction: "up" },
};
