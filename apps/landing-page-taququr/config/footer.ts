import type { FooterConfig } from "@taququr/ui";

import { siteConfig } from "@/config/site";

/**
 * Footer config (chrome).
 *
 * The footer is rendered from the root layout, not from `config.sections`,
 * and is driven entirely by this single object: pick the minimal or sitemap
 * variant, brand block, socials, and actions here — no component changes
 * required.
 *
 * Swap the values below to restyle the whole footer.
 */
export const footerConfig: FooterConfig = {
  variant: "minimal",
  brand: { name: "Taququr", href: "#top" }, // branding literal — stays (decision 2)
  socials: siteConfig.socials,
  // linkGroups: siteConfig.footerLinkGroups, // uncomment with variant: "sitemap"
  actions: [{ label: "Back to top", href: "#top" }],
  copyright: { text: "© 2026 Taququr", year: 2026 },
};
