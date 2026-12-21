import { config } from "@taququr/eslint-config/react-internal";

/** @type {import("eslint").Linter.Config[]} */
export default [
  ...config,
  {
    // Two-state responsive scheme (audit 8.5 round 3, Finding 1): section
    // code + the shared container recipe carry exactly base + one `md:`
    // step. Vendored `components/` is exempt (internal layouts keep sm:).
    files: ["src/sections/**/*.{ts,tsx}", "src/lib/layout.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: 'Literal[value=/\\b(sm|lg|xl|2xl):/]',
          message:
            "Off-scheme breakpoint step: section code carries exactly two states (base + md:). Collapse sm:/lg:/xl:/2xl: into the single md: value — audit 8.5 round 3, Finding 1.",
        },
      ],
    },
  },
];