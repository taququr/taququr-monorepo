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
 * Brand block: logo image when configured, otherwise the brand name as
 * text — mirroring the header's `Logo` treatment. The block links to the
 * site root (`brand.href ?? "/"`), with the optional brand tagline (and
 * the standalone config tagline) rendered underneath.
 */
function BrandBlock({
  brand,
  tagline,
}: {
  brand?: FooterBrand;
  tagline?: string;
}) {
  if (!brand && !tagline) return null;

  return (
    <div data-slot="footer-brand" className="flex flex-col gap-1">
      {brand && (
        <a
          href={brand.href ?? "/"}
          aria-label={brand.name}
          className={cn(
            "flex w-fit items-center gap-2 rounded-lg text-foreground transition-opacity outline-none hover:opacity-80",
            "focus-visible:ring-3 focus-visible:ring-ring/50",
          )}
        >
          {brand.image ? (
            <img src={brand.image} alt="" className="h-6 w-auto" />
          ) : (
            <Paragraph size="base" weight="semibold" className="tracking-tight">
              {brand.name}
            </Paragraph>
          )}
        </a>
      )}
      {brand?.tagline && (
        <Paragraph size="sm" data-slot="footer-brand-tagline">
          {brand.tagline}
        </Paragraph>
      )}
      {tagline && (
        <Paragraph size="sm" data-slot="footer-tagline">
          {tagline}
        </Paragraph>
      )}
    </div>
  );
}

/**
 * Titled link column for the sitemap variant: an optional heading plus a
 * list of links. Untitled groups still render their link list.
 */
function LinkColumn({ group }: { group: FooterLinkGroup }) {
  return (
    <div data-slot="footer-link-group" className="flex flex-col gap-3">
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
          <a href={action.href}>{action.label}</a>
        </Button>
      ))}
    </div>
  );
}

/**
 * Copyright bar: "© {year} {brand name}" by default. `copyright.text`
 * overrides the whole default line; `copyright.year` overrides the year.
 *
 * **Hydration safety**: this footer renders on the server too, so the
 * auto-year is only resolved client-side after mount. Server markup gets
 * a stable year-less placeholder instead of calling `new Date()` during
 * SSR render (which would mismatch the client's first paint).
 */
function CopyrightBar({
  brand,
  copyright,
}: {
  brand?: FooterBrand;
  copyright?: FooterConfig["copyright"];
}) {
  const [year, setYear] = React.useState<number | null>(null);

  React.useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  if (copyright?.text) {
    return (
      <Paragraph
        size="xs"
        data-slot="footer-copyright"
        className="mt-8 border-t border-border pt-6"
      >
        {copyright.text}
      </Paragraph>
    );
  }

  const resolvedYear = copyright?.year ?? year;

  return (
    <Paragraph
      size="xs"
      data-slot="footer-copyright"
      className="mt-8 border-t border-border pt-6"
    >
      © {resolvedYear !== null ? `${resolvedYear} ` : ""}
      {brand?.name ?? ""}
    </Paragraph>
  );
}

/* ------------------------------------------------------------------ */
/* Variant: minimal (7.4)                                              */
/* ------------------------------------------------------------------ */

/**
 * Minimal footer: brand + tagline strip on the left; actions and/or
 * socials on the right from config — the right side is simply empty when
 * neither is configured.
 */
function MinimalFooter({
  brand,
  tagline,
  socials,
  actions,
}: {
  brand?: FooterBrand;
  tagline?: string;
  socials?: FooterSocial[];
  actions?: FooterAction[];
}) {
  const hasRightSide =
    (socials && socials.length > 0) || (actions && actions.length > 0);

  return (
    <div
      data-slot="footer-minimal"
      className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center"
    >
      <BrandBlock brand={brand} tagline={tagline} />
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
 * Sitemap footer ("nav wall"): optional brand block + socials row on top,
 * then a responsive grid of titled link columns. The copyright bar is
 * rendered by the `Footer` shell underneath the variant content.
 */
function SitemapFooter({
  brand,
  tagline,
  socials,
  linkGroups,
}: {
  brand?: FooterBrand;
  tagline?: string;
  socials?: FooterSocial[];
  linkGroups?: FooterLinkGroup[];
}) {
  const hasHeader = Boolean(
    brand || tagline || (socials && socials.length > 0),
  );
  const hasColumns = Boolean(linkGroups && linkGroups.length > 0);

  if (!hasHeader && !hasColumns) return null;

  return (
    <div data-slot="footer-sitemap" className="flex flex-col gap-10">
      {hasHeader && (
        <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <BrandBlock brand={brand} tagline={tagline} />
          <SocialRow socials={socials} />
        </div>
      )}
      {hasColumns && (
        <div
          data-slot="footer-link-grid"
          className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-4"
        >
          {linkGroups!.map((group, index) => (
            <LinkColumn key={group.title ?? `group-${index}`} group={group} />
          ))}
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
  const { variant, brand, tagline, linkGroups, socials, actions, copyright } =
    config;

  return (
    <footer
      data-slot="footer"
      data-variant={variant}
      className={cn("w-full border-t border-border py-10 md:py-14", className)}
    >
      <div className="mx-auto w-full px-4 sm:px-6 lg:px-8">
        {variant === "minimal" ? (
          <MinimalFooter
            brand={brand}
            tagline={tagline}
            socials={socials}
            actions={actions}
          />
        ) : (
          <SitemapFooter
            brand={brand}
            tagline={tagline}
            socials={socials}
            linkGroups={linkGroups}
          />
        )}
        <CopyrightBar brand={brand} copyright={copyright} />
      </div>
    </footer>
  );
}
