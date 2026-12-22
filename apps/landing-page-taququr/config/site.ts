import type { SectionConfigEntry } from "@taququr/ui";
// import HeroImage from "@/public/hero-image.png";
// import HeroVideo from "@/public/hero-video.mp4";

/**
 * Static content config for the landing page.
 *
 * This is the single source of truth for what renders in the page body:
 * the order of `sections` controls the page order. Add, remove, or reorder
 * a section here and the page updates — no component changes required.
 *
 * Each entry is a `SectionConfigEntry`: the section `content` plus an
 * optional `maxWidth` content-width override (a Tailwind max-width class,
 * e.g. `"max-w-5xl"`), merged over the shared section container default.
 *
 * `Header` and `Footer` are *chrome* (rendered in the root layout), so they
 * are intentionally not part of this config.
 */
export const sections: SectionConfigEntry[] = [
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
      background: {
        type: "procedural",
        effect: "mesh-gradient",
        palette: {
          primary: { light: "oklch(0.45 0.13 250)", dark: "#113355" },
          secondary: { light: "oklch(0.68 0.11 250)", dark: "#88bbff" },
        },
        speed: "fast",
      },
      slogan: {
        badge: "New",
        headline: "Your headline here",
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
      heading: "Simple, transparent pricing",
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
      heading: "Frequently asked questions",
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
      headline: "Reach out to us",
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
];
