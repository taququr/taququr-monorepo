"use client";

import * as React from "react";
import { Menu, X } from "lucide-react";

import { Button } from "../components/button";
import { ThemeToggle } from "../components/theme-toggle";
import { cn } from "../lib/utils";
import type {
  HeaderAction,
  HeaderConfig,
  HeaderLogo,
  HeaderNavLink,
} from "./types";

/* ------------------------------------------------------------------ */
/* Hooks                                                                */
/* ------------------------------------------------------------------ */

/**
 * Tracks whether the user has scrolled past the hero section.
 *
 * Used by the `transparent` + `follow-user` combination to drive the
 * transparent → opaque transformation. The threshold defaults to the hero's
 * height (measured live, so it stays correct across resizes).
 */
function useScrolledPastHero(enabled: boolean): boolean {
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    if (!enabled) return;

    const onScroll = () => {
      const hero = document.getElementById("hero");
      const heroHeight = hero ? hero.offsetHeight : 0;
      const next = window.scrollY > heroHeight;
      setScrolled((prev) => (prev === next ? prev : next));
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [enabled]);

  return scrolled;
}

/**
 * Highlights the nav link whose section is most visible in the viewport.
 *
 * Uses an IntersectionObserver over the sections referenced by `navLinks`
 * (matched by their `#id`). Sections that don't exist are simply ignored, so
 * the spy degrades gracefully as sections are added or removed.
 */
function useScrollSpy(ids: string[]): string | null {
  const [activeId, setActiveId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (ids.length === 0) return;

    const visibility: Record<string, number> = {};
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibility[entry.target.id] = entry.isIntersecting
            ? entry.intersectionRatio
            : 0;
        });

        let maxId: string | null = null;
        let maxRatio = 0;
        for (const [id, ratio] of Object.entries(visibility)) {
          if (ratio > maxRatio) {
            maxRatio = ratio;
            maxId = id;
          }
        }
        setActiveId((prev) => (prev === maxId ? prev : maxId));
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] },
    );

    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [ids]);

  return activeId;
}

/** Locks the body scroll while `locked` is true. */
function useBodyScrollLock(locked: boolean): void {
  React.useEffect(() => {
    if (!locked) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [locked]);
}

/* ------------------------------------------------------------------ */
/* Desktop variant styling                                             */
/* ------------------------------------------------------------------ */

/** Surface + shape classes for each desktop variant. */
const DESKTOP_VARIANTS: Record<HeaderConfig["desktop"]["variant"], string> = {
  "bar-full": "w-full border-b border-border bg-background/80 backdrop-blur",
  "bar-contained": "w-full border-b border-border bg-background/80 backdrop-blur",
  pill:
    "mx-auto mt-4 w-fit rounded-full border border-border bg-background/80 shadow-md backdrop-blur",
  "rounded-card":
    "mx-auto mt-4 w-fit rounded-2xl border border-border bg-background/80 shadow-md backdrop-blur",
  "bar-floating":
    "mx-auto mt-4 w-fit rounded-lg border border-border bg-background/80 shadow-md backdrop-blur",
  "logo-centered": "w-full border-b border-border bg-background/80 backdrop-blur",
  transparent: "w-full border-transparent bg-transparent",
  "border-only": "w-full border-b border-border bg-transparent",
};

/** Inner content width classes for each desktop variant. */
const DESKTOP_CONTENT: Record<HeaderConfig["desktop"]["variant"], string> = {
  "bar-full": "mx-auto w-full max-w-7xl px-4 py-3",
  "bar-contained": "mx-auto w-full max-w-6xl px-4 py-3",
  pill: "px-4 py-2",
  "rounded-card": "px-4 py-2.5",
  "bar-floating": "px-5 py-2.5",
  "logo-centered": "mx-auto w-full max-w-7xl px-4 py-3",
  transparent: "mx-auto w-full max-w-7xl px-4 py-3",
  "border-only": "mx-auto w-full max-w-7xl px-4 py-3",
};

/* ------------------------------------------------------------------ */
/* Mobile pattern styling                                              */
/* ------------------------------------------------------------------ */

const MOBILE_PATTERNS: Record<
  HeaderConfig["mobile"]["pattern"],
  { container: string; panel: string }
> = {
  "slide-in": {
    container: "fixed inset-0 z-[60]",
    panel:
      "fixed inset-y-0 right-0 w-72 max-w-[80vw] border-l border-border bg-background animate-header-slide-in-right",
  },
  sheet: {
    container: "fixed inset-0 z-[60] bg-background",
    panel: "absolute inset-0 animate-header-slide-in-bottom",
  },
  dropdown: {
    container: "fixed inset-0 z-[60]",
    panel:
      "absolute top-16 right-4 w-64 max-w-[80vw] rounded-xl border border-border bg-popover p-3 shadow-lg animate-header-fade-zoom",
  },
};

/* ------------------------------------------------------------------ */
/* Sub-components                                                       */
/* ------------------------------------------------------------------ */

function Logo({ logo }: { logo: HeaderLogo }) {
  const content = logo.image ? (
    <img src={logo.image} alt={logo.name} className="h-6 w-auto" />
  ) : (
    <span className="text-base font-semibold tracking-tight">{logo.name}</span>
  );

  if (logo.href) {
    return (
      <a href={logo.href} aria-label={logo.name} className="flex items-center gap-2">
        {content}
      </a>
    );
  }
  return <div className="flex items-center gap-2">{content}</div>;
}

function NavLinks({
  navLinks,
  activeId,
}: {
  navLinks: HeaderNavLink[];
  activeId: string | null;
}) {
  return (
    <nav aria-label="Primary" className="flex items-center gap-1">
      {navLinks.map((link) => {
        const id = link.href.replace("#", "");
        const isActive = activeId === id;
        return (
          <a
            key={link.href}
            href={link.href}
            aria-current={isActive ? "true" : undefined}
            className={cn(
              "rounded-lg px-3 py-1.5 text-sm transition-colors",
              isActive
                ? "bg-secondary text-secondary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {link.label}
          </a>
        );
      })}
    </nav>
  );
}

function HeaderActions({
  actions,
  showThemeToggle,
}: {
  actions?: HeaderAction[];
  showThemeToggle?: boolean;
}) {
  return (
    <>
      {actions?.map((action) => (
        <Button key={action.href} asChild variant={action.variant} size="sm">
          <a href={action.href}>{action.label}</a>
        </Button>
      ))}
      {showThemeToggle && <ThemeToggle />}
    </>
  );
}

function MobileMenu({
  config,
  activeId,
}: {
  config: HeaderConfig;
  activeId: string | null;
}) {
  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const wasOpenRef = React.useRef(false);

  const pattern = config.mobile.pattern;
  const { container, panel } = MOBILE_PATTERNS[pattern];

  useBodyScrollLock(open);

  const close = React.useCallback(() => setOpen(false), []);

  // Close on Escape.
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  // Close when clicking outside the panel.
  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (panelRef.current?.contains(target)) return;
      close();
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open, close]);

  // Focus the panel when opened; return focus to the trigger when closed.
  // Skips the initial mount so the trigger isn't focused on page load.
  React.useEffect(() => {
    if (open) {
      panelRef.current?.focus();
      wasOpenRef.current = true;
    } else if (wasOpenRef.current) {
      triggerRef.current?.focus();
      wasOpenRef.current = false;
    }
  }, [open]);

  return (
    <>
      <Button
        ref={triggerRef}
        variant="ghost"
        size="icon"
        className="md:hidden"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <Menu className="h-[1.2rem] w-[1.2rem]" />
        <span className="sr-only">Open menu</span>
      </Button>

      {open && (
        <div className={container}>
          <div
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile menu"
            className={cn("flex flex-col", panel)}
          >
            <div className="flex justify-end p-3">
              <Button variant="ghost" size="icon" onClick={close}>
                <X className="h-[1.2rem] w-[1.2rem]" />
                <span className="sr-only">Close menu</span>
              </Button>
            </div>

            <nav className="flex flex-col gap-1 px-3" aria-label="Mobile">
              {config.navLinks.map((link) => {
                const id = link.href.replace("#", "");
                const isActive = activeId === id;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={close}
                    className={cn(
                      "rounded-lg px-3 py-2 text-sm transition-colors",
                      isActive
                        ? "bg-secondary text-secondary-foreground"
                        : "text-foreground hover:bg-muted",
                    )}
                  >
                    {link.label}
                  </a>
                );
              })}
            </nav>

            {config.actions && config.actions.length > 0 && (
              <div className="mt-auto flex flex-col gap-2 p-3">
                {config.actions.map((action) => (
                  <Button
                    key={action.href}
                    asChild
                    variant={action.variant}
                    className="w-full"
                  >
                    <a href={action.href} onClick={close}>
                      {action.label}
                    </a>
                  </Button>
                ))}
              </div>
            )}

            {config.showThemeToggle && (
              <div className="flex justify-center p-3">
                <ThemeToggle />
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

function HeaderContent({
  logo,
  navLinks,
  activeId,
  actions,
  showThemeToggle,
  isLogoCentered,
  config,
}: {
  logo: HeaderLogo;
  navLinks: HeaderNavLink[];
  activeId: string | null;
  actions?: HeaderAction[];
  showThemeToggle?: boolean;
  isLogoCentered: boolean;
  config: HeaderConfig;
}) {
  const rightGroup = (
    <div className="flex items-center gap-1">
      <div className="hidden items-center gap-1 md:flex">
        <NavLinks navLinks={navLinks} activeId={activeId} />
        <HeaderActions actions={actions} showThemeToggle={showThemeToggle} />
      </div>
      <MobileMenu config={config} activeId={activeId} />
    </div>
  );

  if (isLogoCentered) {
    return (
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4">
        {/* Empty left column keeps the logo visually centered. */}
        <div className="hidden md:block" />
        <Logo logo={logo} />
        {rightGroup}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-4">
      <Logo logo={logo} />
      {rightGroup}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Header                                                               */
/* ------------------------------------------------------------------ */

/**
 * Config-driven header (chrome).
 *
 * Rendered from the page layout (not from `config.sections`) and driven
 * entirely by a single `HeaderConfig` object: one component, every variant
 * and behavior selected from config.
 */
export function Header({
  config,
  className,
}: {
  config: HeaderConfig;
  className?: string;
}) {
  const { logo, navLinks, actions, showThemeToggle } = config;
  const { variant, behavior = "fixed" } = config.desktop;

  const navIds = React.useMemo(
    () => navLinks.map((l) => l.href.replace("#", "")).filter(Boolean),
    [navLinks],
  );
  const activeId = useScrollSpy(navIds);

  const isTransparentFollowUser =
    variant === "transparent" && behavior === "follow-user";
  const scrolled = useScrolledPastHero(isTransparentFollowUser);

  // Surface: transparent variants start transparent; transparent +
  // follow-user becomes opaque once the user scrolls past the hero.
  const surface = React.useMemo(() => {
    if (variant === "transparent") {
      return scrolled
        ? "w-full border-b border-border bg-background shadow-sm"
        : "w-full border-transparent bg-transparent";
    }
    return DESKTOP_VARIANTS[variant];
  }, [variant, scrolled]);

  const isLogoCentered = variant === "logo-centered";

  return (
    <header
      data-slot="header"
      data-variant={variant}
      className={cn("fixed inset-x-0 top-0 z-50", className)}
    >
      <div className={cn(surface, "transition-colors duration-300")}>
        <div className={DESKTOP_CONTENT[variant]}>
          <HeaderContent
            logo={logo}
            navLinks={navLinks}
            activeId={activeId}
            actions={actions}
            showThemeToggle={showThemeToggle}
            isLogoCentered={isLogoCentered}
            config={config}
          />
        </div>
      </div>
    </header>
  );
}
