import type { HeaderConfig } from "@taququr/ui";

import { siteConfig } from "@/config/site";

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
  logo: { name: "Taququr", href: "#top" }, // branding literal — stays (decision 2)
  navLinks: siteConfig.nav,
  actions: [{ label: "Get started", href: "#cta", variant: "default" }],
  showThemeToggle: true,
  desktop: { variant: "bar-contained", transparency: "opaque" },
  mobile: { pattern: "dropdown", direction: "up" },
};
