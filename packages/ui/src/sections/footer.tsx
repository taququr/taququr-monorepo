"use client";

import * as React from "react";
import {
  Chrome,
  Codepen,
  Codesandbox,
  Dribbble,
  Facebook,
  Figma,
  Framer,
  Github,
  Gitlab,
  Instagram,
  Linkedin,
  Pocket,
  Slack,
  Trello,
  Twitch,
  Twitter,
  Youtube,
} from "lucide-brands";
import type { LucideIcon } from "lucide-react";

import { Button } from "../components/button";
import { Paragraph } from "../components/typography";
import { SECTION_CONTAINER } from "../lib/layout";
import { cn } from "../lib/utils";
import type {
  FooterAction,
  FooterBrand,
  FooterConfig,
  FooterLinkGroup,
  FooterSocial,
} from "./types";

/* ------------------------------------------------------------------ */
/* Social icon map (lucide-brands)                                     */
/* ------------------------------------------------------------------ */

/**
 * Maps every `FooterSocial["icon"]` config key to its `lucide-brands`
 * component. `lucide-react` v1+ ships no brand icons, so these come from
 * `lucide-brands` (drop-in React components typed as lucide-react's
 * `LucideIcon`). Note: the "twitter" key maps to `Twitter` — there is no
 * `XIcon` export in this package. "chrome" is an alias of `Chromium`.
 */
const SOCIAL_ICONS: Record<FooterSocial["icon"], LucideIcon> = {
  github: Github,
  twitter: Twitter,
  linkedin: Linkedin,
  instagram: Instagram,
  youtube: Youtube,
  facebook: Facebook,
  slack: Slack,
  figma: Figma,
  dribbble: Dribbble,
  gitlab: Gitlab,
  twitch: Twitch,
  trello: Trello,
  pocket: Pocket,
  codepen: Codepen,
  codesandbox: Codesandbox,
  chrome: Chrome,
  framer: Framer,
};

/* ------------------------------------------------------------------ */
/* Shared sub-components                                               */
/* ------------------------------------------------------------------ */

/**
 * Resolves the current year client-side only. The footer renders on the
 * server too, so the auto-year is set after mount: server markup gets a
 * stable year-less value instead of calling `new Date()` during SSR render
 * (which would mismatch the client's first paint).
 */
function useCopyrightYear(): number | null {
  const [year, setYear] = React.useState<number | null>(null);

  React.useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return year;
}

/**
 * The default copyright line — `© {year} {brand name}`, or the configured
 * logo image inline in place of the name when `brand.image` is set. `brand.href`
 * is intentionally not used as a link target: the brand appears ONLY in the
 * copyright line (no separate brand block anywhere else).
 */
function CopyrightLine({
  brand,
  year,
}: {
  brand?: FooterBrand;
  year: number | null;
}) {
  return (
    <>
      © {year !== null ? `${year} ` : ""}
      {brand?.image ? (
        <img src={brand.image} alt="" className="h-6 w-auto" />
      ) : (
        (brand?.name ?? "")
      )}
    </>
  );
}

/**
 * Titled link column for the sitemap variant: an optional heading plus a
 * list of links. Untitled groups still render their link list.
 */
function LinkColumn({ group }: { group: FooterLinkGroup }) {
  return (
    <div
      data-slot="footer-link-group"
      className="flex flex-col gap-3 md:flex-1"
    >
      {group.title && (
        <Paragraph
          size="xs"
          weight="semibold"
          color="foreground"
          className="uppercase tracking-wider"
          data-slot="footer-link-group-title"
        >
          {group.title}
        </Paragraph>
      )}
      <ul className="flex flex-col gap-2">
        {group.links.map((link) => (
          <li key={`${link.href}-${link.label}`}>
            <a
              href={link.href}
              className={cn(
                "w-fit rounded-sm text-sm text-muted-foreground transition-colors outline-none hover:text-foreground",
                "focus-visible:ring-3 focus-visible:ring-ring/50",
              )}
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Row of social icon links. Each icon is aria-hidden; the accessible name
 * comes from `social.label` on the anchor (structural a11y groundwork).
 */
function SocialRow({ socials }: { socials?: FooterSocial[] }) {
  if (!socials || socials.length === 0) return null;

  return (
    <div data-slot="footer-socials" className="flex items-center gap-3">
      {socials.map((social) => {
        const Icon = SOCIAL_ICONS[social.icon];
        return (
          <a
            key={`${social.icon}-${social.href}`}
            href={social.href}
            aria-label={social.label}
            className={cn(
              "rounded-lg p-1 text-muted-foreground transition-colors outline-none hover:text-foreground",
              "focus-visible:ring-3 focus-visible:ring-ring/50",
            )}
          >
            <Icon aria-hidden className="h-[1.2rem] w-[1.2rem]" />
          </a>
        );
      })}
    </div>
  );
}

/**
 * Right-side action buttons (minimal variant slot, e.g. back-to-top).
 * Rendered as small ghost buttons, mirroring the header's actions row.
 */
function FooterActions({ actions }: { actions?: FooterAction[] }) {
  if (!actions || actions.length === 0) return null;

  return (
    <div
      data-slot="footer-actions"
      className="flex flex-wrap items-center gap-2"
    >
      {actions.map((action) => (
        <Button
          key={`${action.href}-${action.label}`}
          asChild
          variant="ghost"
          size="sm"
        >
          <a
            key={action.label}
            href={action.href}
            onClick={(e) => {
              if (!action.href.startsWith("#")) return;
              e.preventDefault();
              const reduced = window.matchMedia(
                "(prefers-reduced-motion: reduce)",
              ).matches;
              const behavior = reduced ? "auto" : "smooth";
              const target = document.getElementById(action.href.slice(1));
              if (target) {
                target.scrollIntoView({ behavior, block: "start" });
              } else {
                window.scrollTo({ top: 0, behavior }); // fallback: page top
              }
            }}
          >
            {action.label}
          </a>
        </Button>
      ))}
    </div>
  );
}

/**
 * The copyright line as a paragraph, shared by both variants.
 * `copyright.text` overrides the whole default line; `copyright.year`
 * overrides the year (otherwise resolved client-side — see
 * `useCopyrightYear`). `className` carries the variant-specific framing:
 * the sitemap bar's `mt-8 border-t border-border pt-6` divider, or no
 * divider at all inside the minimal row.
 */
function CopyrightParagraph({
  brand,
  copyright,
  className,
}: {
  brand?: FooterBrand;
  copyright?: FooterConfig["copyright"];
  className?: string;
}) {
  const year = useCopyrightYear();

  if (copyright?.text) {
    return (
      <Paragraph size="xs" data-slot="footer-copyright" className={className}>
        {copyright.text}
      </Paragraph>
    );
  }

  return (
    <Paragraph size="xs" data-slot="footer-copyright" className={className}>
      <CopyrightLine brand={brand} year={copyright?.year ?? year} />
    </Paragraph>
  );
}

/* ------------------------------------------------------------------ */
/* Variant: minimal (7.4)                                              */
/* ------------------------------------------------------------------ */

/**
 * Minimal footer: ONE single-row section. The left side is the copyright
 * run (default line, inline logo when `brand.image` is set, or the
 * `copyright.text` override); the right side holds actions and/or socials
 * from config — simply empty (degrades gracefully) when neither is
 * configured. No separate copyright bar and no divider inside this row.
 */
function MinimalFooter({
  brand,
  copyright,
  socials,
  actions,
}: {
  brand?: FooterBrand;
  copyright?: FooterConfig["copyright"];
  socials?: FooterSocial[];
  actions?: FooterAction[];
}) {
  const hasRightSide =
    (socials && socials.length > 0) || (actions && actions.length > 0);

  return (
    <div
      data-slot="footer-minimal"
      className="flex flex-col items-center justify-between gap-4 md:items-start md:flex-row md:items-center"
    >
      <CopyrightParagraph brand={brand} copyright={copyright} />
      {hasRightSide && (
        <div className="flex flex-wrap items-center gap-4">
          <FooterActions actions={actions} />
          <SocialRow socials={socials} />
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Variant: sitemap (7.5)                                              */
/* ------------------------------------------------------------------ */

/**
 * Sitemap footer ("nav wall"): optional socials row on top (no brand block
 * — the brand appears only in the copyright bar), then a centered,
 * responsive flex row of titled link columns: one column below `md`, four
 * columns from `md` up (extra groups wrap onto new rows). The full-width
 * copyright bar with its divider is rendered by the `Footer` shell
 * underneath this variant's content only.
 */
function SitemapFooter({
  socials,
  linkGroups,
}: {
  socials?: FooterSocial[];
  linkGroups?: FooterLinkGroup[];
}) {
  const hasSocials = Boolean(socials && socials.length > 0);
  const hasColumns = Boolean(linkGroups && linkGroups.length > 0);

  if (!hasSocials && !hasColumns) return null;

  return (
    <div data-slot="footer-sitemap" className="flex flex-col gap-10">
      {hasSocials && <SocialRow socials={socials} />}
      {hasColumns && (
        <div className="mx-auto max-w-7xl">
          <div
            data-slot="footer-link-grid"
            className="flex flex-col gap-y-8 md:flex-row md:flex-wrap md:gap-x-6"
          >
            {linkGroups!.map((group, index) => (
              <LinkColumn key={group.title ?? `group-${index}`} group={group} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

/**
 * Config-driven footer (chrome).
 *
 * Rendered from the page layout (not from `config.sections`) and driven
 * entirely by a single `FooterConfig` object: one component, both variants
 * (`minimal`, `sitemap`) selected from config — mirroring the Header
 * architecture. Like the header, it is chrome and deliberately excluded
 * from the `SectionType` / `SectionContent` union and any registry.
 *
 * The brand appears ONLY in the copyright line (no separate brand block):
 * `brand.image` replaces the name with a small inline logo. The shell
 * renders the variant content and frames it with tighter padding; the
 * sitemap variant additionally gets a full-width, divided copyright bar
 * underneath, while the minimal variant merges the copyright into its
 * single row (no separate bar, no divider).
 *
 * Renders a `<footer>` landmark with `data-slot="footer"` / `data-variant`
 * hooks for styling; social links carry their config label as aria-label.
 * No ThemeToggle here — it belongs to the header only.
 */
export function Footer({
  config,
  className,
}: {
  config: FooterConfig;
  className?: string;
}) {
  const { variant, brand, linkGroups, socials, actions, copyright } = config;

  return (
    <footer
      data-slot="footer"
      data-variant={variant}
      className={cn("w-full border-t border-border py-4 md:py-6", className)}
    >
      <div className={cn(SECTION_CONTAINER)}>
        {variant === "minimal" ? (
          <MinimalFooter
            brand={brand}
            copyright={copyright}
            socials={socials}
            actions={actions}
          />
        ) : (
          <>
            <SitemapFooter socials={socials} linkGroups={linkGroups} />
            <CopyrightParagraph
              brand={brand}
              copyright={copyright}
              className="mt-8 border-t border-border pt-6"
            />
          </>
        )}
      </div>
    </footer>
  );
}
