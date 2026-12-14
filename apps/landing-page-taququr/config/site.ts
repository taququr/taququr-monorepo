import type { SectionContent } from "@taququr/ui";
// import HeroImage from "@/public/hero-image.png";
// import HeroVideo from "@/public/hero-video.mp4";

/**
 * Static content config for the landing page.
 *
 * This is the single source of truth for what renders in the page body:
 * the order of `sections` controls the page order. Add, remove, or reorder
 * a section here and the page updates — no component changes required.
 *
 * `Header` and `Footer` are *chrome* (rendered in the root layout), so they
 * are intentionally not part of this config.
 */
export const sections: SectionContent[] = [
  {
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
        primary: "#113355",
        secondary: "#88bbff",
      },
      speed: "fast",
    },
    slogan: {
      badge: "New",
      headline: "Your headline here",
      subheadline: "Placeholder subheadline — replace me.",
      ctas: [
        { label: "Get started", href: "#cta", variant: "primary" },
        { label: "Learn more", href: "#", variant: "secondary" },
      ],
    },
  },
  // {
  //   type: "cta",
  //   variant: "mainstream",
  //   catchphrase: "Ready to get started?",
  //   subCatchphrase: "Join today and see what you've been missing.",
  //   button: { label: "Get started", href: "#" },
  //   secondaryButton: { label: "Learn more", href: "#features" },
  // },
  {
    type: "cta",
    variant: "email-capture",
    headline: "Reach out to us",
    subtext: "Placeholder tagline — replace me.",
    privacyNote: "We do not spam, only gives what you opt in and what you want",
  },
  // {
  //   type: "cta",
  //   variant: "contact",
  //   headline: "Reach out to us",
  //   methods: [
  //     {
  //       label: "email",
  //       href: "#",
  //     },
  //   ],
  // },
];
