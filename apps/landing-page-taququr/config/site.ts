/**
 * Site content configuration — the single source of truth for all content.
 *
 * Conventions (handover checklist):
 * - `identity` values are real (set in Task 9) — not placeholders.
 * - Section copy at headline/heading/answer level is placeholder: it reads
 *   "Placeholder … — replace me." Replace every marked string at handover.
 * - Data-level defaults are intentionally unmarked — review them at handover:
 *   card names/prices/features, FAQ questions, nav labels, social hrefs.
 */

import type {
  FooterLinkGroup,
  FooterSocial,
  HeaderNavLink,
  SectionConfigEntry,
} from "@taququr/ui";
// import HeroImage from "@/public/hero-image.png";
// import HeroVideo from "@/public/hero-video.mp4";

/** Site identity — feeds metadata, JSON-LD, robots, sitemap. */
export interface SiteIdentity {
  name: string;
  description: string;
  url: string;
}

/**
 * All site content in one typed place — the handover contract.
 * A client edits everything here (plus presentation slots in
 * config/header.ts / config/footer.ts); components never hardcode copy.
 */
export interface SiteConfig {
  identity: SiteIdentity;
  /** Header nav links. */
  nav: HeaderNavLink[];
  /** Footer social icon links. */
  socials: FooterSocial[];
  /** Footer "sitemap"-variant link columns. */
  footerLinkGroups: FooterLinkGroup[];
  /** Page body sections, in render order. `hero` first, `cta` last
   *  (enforced by `lib/validate-sections.ts` in dev). */
  sections: SectionConfigEntry[];
}

export const siteConfig: SiteConfig = {
  identity: {
    name: "Taququr Landing Page", // was SITE_NAME (config/seo.ts)
    description:
      "Showcase landing page type website about Taququr and its services.",
    url: "https://landing-page.taququr.com",
  },
  nav: [
    { label: "Pricing", href: "#pricing" },
    { label: "FaQs", href: "#faq" },
  ],
  socials: [{ icon: "github", label: "GitHub", href: "#" }],
  footerLinkGroups: [],
  sections: [
    {
      content: {
        type: "hero",
        layout: "centered",
        // background: {
        //   type: "solid",
        //   color: "#113355",
        // },
        // background: {
        //   type: "svg-pattern",
        //   pattern: "dots",
        //   color: "#88bbff",
        //   backgroundColor: "#113355",
        //   opacity: 0.25,
        // },
        // background: {
        //   type: "procedural",
        //   effect: "mesh-gradient",
        //   palette: {
        //     primary: { light: "oklch(0.45 0.13 250)", dark: "#113355" },
        //     secondary: { light: "oklch(0.68 0.11 250)", dark: "#88bbff" },
        //   },
        //   speed: "fast",
        // },
        background: {
          type: "procedural",
          effect: "aurora",
          palette: {
            primary: { light: "oklch(0.45 0.13 250)", dark: "#113355" },
            secondary: { light: "oklch(0.68 0.11 250)", dark: "#88bbff" },
          },
          speed: "medium",
        },
        // background: {
        //   type: "procedural",
        //   effect: "noise",
        //   palette: {
        //     primary: { light: "oklch(0.45 0.13 250)", dark: "#113355" },
        //     secondary: { light: "oklch(0.68 0.11 250)", dark: "#88bbff" },
        //   },
        //   speed: "medium",
        // },
        slogan: {
          badge: "New",
          headline: "Placeholder headline — replace me.",
          subheadline: "Placeholder subheadline — replace me.",
          colors: {
            headline: { light: "oklch(0.145 0 0)" },
            subheadline: { light: "oklch(0.145 0 0)" },
            badgeText: { light: "#ffffff" },
            badgeBackground: { light: "#0369a1" },
          },
          ctas: [
            { label: "Get started", href: "#cta", variant: "primary" },
            { label: "Learn more", href: "#", variant: "secondary" },
          ],
        },
      },
    },
    {
      content: {
        type: "pricing",
        // maxWidth: "max-w-5xl",
        heading: "Placeholder heading — replace me.",
        subheading: "Placeholder subheading — replace me.",
        cards: [
          {
            name: "Starter",
            price: 9,
            currency: "$",
            period: "/month",
            description: "For individuals getting started.",
            features: ["1 project", "Basic analytics", "Community support"],
            cta: { label: "Get started", href: "#cta" },
          },
          {
            name: "Pro",
            price: 29,
            currency: "$",
            period: "/month",
            description: "For growing teams that need more.",
            features: [
              "Unlimited projects",
              "Advanced analytics",
              "Priority support",
              "Team collaboration",
              "Custom integrations",
            ],
            cta: { label: "Get started", href: "#cta" },
            recommended: true,
          },
          {
            name: "Enterprise",
            price: "Custom",
            description: "For organizations with advanced needs.",
            features: [
              "Everything in Pro",
              "Dedicated support",
              "Custom onboarding",
              "SLA guarantees",
            ],
            cta: { label: "Contact sales", href: "#cta" },
          },
        ],
      },
    },
    {
      content: {
        type: "faq",
        heading: "Placeholder heading — replace me.",
        subheading: "Placeholder subheading — replace me.",
        items: [
          {
            question: "What is this product?",
            answer:
              "Placeholder answer — replace me. A short description of what the product does and who it is for.",
          },
          {
            question: "How do I get started?",
            answer:
              "Placeholder answer — replace me. A quick summary of the signup or onboarding flow.",
          },
          {
            question: "Can I change my plan later?",
            answer:
              "Placeholder answer — replace me. Explain whether upgrades and downgrades are possible.",
          },
          {
            question: "Do you offer refunds?",
            answer:
              "Placeholder answer — replace me. State the refund policy or link to the terms.",
          },
          {
            question: "How can I contact support?",
            answer:
              "Placeholder answer — replace me. Mention support channels and expected response times.",
          },
        ],
      },
    },
    // {
    //   content: {
    //     type: "cta",
    //     variant: "mainstream",
    //     catchphrase: "Ready to get started?",
    //     subCatchphrase: "Join today and see what you've been missing.",
    //     button: { label: "Get started", href: "#" },
    //     secondaryButton: { label: "Learn more", href: "#features" },
    //   },
    // },
    {
      content: {
        type: "cta",
        variant: "email-capture",
        headline: "Placeholder headline — replace me.",
        subtext: "Placeholder tagline — replace me.",
        privacyNote:
          "We do not spam, only gives what you opt in and what you want",
      },
    },
    // {
    //   content: {
    //     type: "cta",
    //     variant: "contact",
    //     headline: "Reach out to us",
    //     methods: [
    //       {
    //         label: "email",
    //         href: "#",
    //       },
    //     ],
    //   },
    // },
  ],
};
