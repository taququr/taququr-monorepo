import type { FooterConfig } from "@taququr/ui";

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
  brand: { name: "Taququr", href: "#top" },
  tagline: "Placeholder tagline — replace me.",
  socials: [{ icon: "github", label: "GitHub", href: "#" }],
  actions: [{ label: "Back to top", href: "#top" }],
  copyright: {},
  // variant: "sitemap",
  // linkGroups: [
  //   {
  //     title: "bignavone",
  //     links: [
  //       {
  //         label: "navone",
  //         href: "#oneone",
  //       },
  //       {
  //         label: "navtwo",
  //         href: "#twoone",
  //       },
  //     ],
  //   },
  //   {
  //     title: "bignavtwo",
  //     links: [
  //       {
  //         label: "navone",
  //         href: "#twoone",
  //       },
  //       {
  //         label: "navtwo",
  //         href: "#twotwo",
  //       },
  //     ],
  //   },
  // ],
};
