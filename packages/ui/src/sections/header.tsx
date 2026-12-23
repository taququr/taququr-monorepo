"use client";

import * as React from "react";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { Transition } from "framer-motion";

import { Button } from "../components/button";
import { Paragraph } from "../components/typography";
import { ThemeToggle } from "../components/theme-toggle";
import { cn } from "../lib/utils";
import type { HeaderAction, HeaderConfig, HeaderLogo, HeaderNavLink } from "./types";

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
    if (!enabled) {
      setScrolled(false);
      return;
    }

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
 * "Reached section" scroll spy: a nav link lights up only once the user has
 * scrolled into its section — the last section whose top edge has crossed
 * below the fixed header wins; nothing is lit while above all listed
 * sections. rAF-throttled passive scroll listener; deterministic by
 * construction (no IntersectionObserver ratio heuristic that anticipates
 * the scroll).
 */
function useReachedSection(sectionIds: string[], offset = 96): string | null {
  const [activeId, setActiveId] = React.useState<string | null>(null);

  React.useEffect(() => {
    let raf = 0;
    const update = () => {
      let reached: string | null = null;
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= offset) {
          reached = id; // last reached wins
        }
      }
      setActiveId((prev) => (prev === reached ? prev : reached));
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update(); // initial state on mount
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [sectionIds, offset]);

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

function usePrefersReducedMotion(): boolean {
  const [prefersReduced, setPrefersReduced] = React.useState(false);

  React.useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReduced(mediaQuery.matches);

    const onChange = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mediaQuery.addEventListener("change", onChange);
    return () => mediaQuery.removeEventListener("change", onChange);
  }, []);

  return prefersReduced;
}

/* ------------------------------------------------------------------ */
/* Desktop variant styling                                             */
/* ------------------------------------------------------------------ */

/** Surface + shape classes for each desktop variant (base shape; the `floating-card` radius comes from `roundness`). */
const DESKTOP_VARIANTS: Record<HeaderConfig["desktop"]["variant"], string> = {
  "bar-full": "w-full border-b border-border",
  "bar-contained": "w-full border-b border-border",
  "bar-centered": "w-full border-b border-border",
  "floating-card": "mx-auto mt-4 w-fit border border-border bg-background/80 shadow-md backdrop-blur",
  "border-only": "w-full border-b border-border bg-transparent",
};

/** Background treatment per `transparency` level (bar variants only). */
const BAR_TRANSPARENCY: Record<NonNullable<HeaderConfig["desktop"]["transparency"]>, string> = {
  transparent: "bg-transparent",
  low: "bg-background/25 backdrop-blur-sm",
  medium: "bg-background/60 backdrop-blur",
  opaque: "bg-background",
};

/** Inner content width classes for each desktop variant. */
const DESKTOP_CONTENT: Record<HeaderConfig["desktop"]["variant"], string> = {
  "bar-full": "mx-auto w-full px-4 py-3",
  "bar-contained": "mx-auto max-w-7xl px-4 py-3",
  "bar-centered": "mx-auto max-w-7xl px-4 py-3",
  "floating-card": "px-5 py-2.5",
  "border-only": "mx-auto w-full max-w-7xl px-4 py-3",
};

const FLOATING_CARD_ROUNDNESS: Record<NonNullable<HeaderConfig["desktop"]["roundness"]>, string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  "2xl": "rounded-2xl",
  "3xl": "rounded-3xl",
  full: "rounded-full",
};

/* ------------------------------------------------------------------ */
/* Mobile pattern styling                                              */
/* ------------------------------------------------------------------ */

const MOBILE_PATTERNS: Record<"overlay" | "dropdown", { container: string; panel: string }> = {
  overlay: {
    container: "fixed top-0 left-0 w-full h-screen z-60",
    panel: "absolute top-0 left-0 w-full h-screen flex flex-col bg-background",
  },
  dropdown: {
    container: "fixed inset-0 z-60",
    panel: "fixed w-64 max-w-[80vw] rounded-xl border border-border bg-popover shadow-lg",
  },
};

const MOBILE_DROPDOWN_POSITIONS: Record<HeaderConfig["desktop"]["variant"], string> = {
  "bar-full": "top-16 right-4",
  "bar-contained": "top-16 right-4",
  "bar-centered": "top-16 right-4",
  "floating-card": "top-18 left-1/2 -translate-x-1/2",
  "border-only": "top-16 right-4",
};

/* ------------------------------------------------------------------ */
/* Sub-components                                                       */
/* ------------------------------------------------------------------ */

function Logo({ logo }: { logo: HeaderLogo }) {
  const content = logo.image ? (
    <img src={logo.image} alt={logo.name} className="h-6 w-auto pr-4" />
  ) : (
    <Paragraph size="base" weight="semibold" className="pr-4 tracking-tight">
      {logo.name}
    </Paragraph>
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

function NavLinks({ navLinks, activeId }: { navLinks: HeaderNavLink[]; activeId: string | null }) {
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
              "rounded-lg px-3 py-1.5 text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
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

function HeaderActions({ actions, showThemeToggle }: { actions?: HeaderAction[]; showThemeToggle?: boolean }) {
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

function MobileMenu({ config, activeId }: { config: HeaderConfig; activeId: string | null }) {
  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const wasOpenRef = React.useRef(false);

  const pattern = config.mobile.pattern;
  const { container } = MOBILE_PATTERNS[pattern];
  const panel = cn(
    MOBILE_PATTERNS[pattern].panel,
    pattern === "dropdown" && MOBILE_DROPDOWN_POSITIONS[config.desktop.variant],
  );
  const direction = config.mobile.direction ?? "right";
  const reduceMotion = usePrefersReducedMotion();

  useBodyScrollLock(open);

  const close = React.useCallback(() => setOpen(false), []);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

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

  React.useEffect(() => {
    if (open) {
      panelRef.current?.focus();
      wasOpenRef.current = true;
    } else if (wasOpenRef.current) {
      triggerRef.current?.focus();
      wasOpenRef.current = false;
    }
  }, [open]);

  const panelMotion = React.useMemo(() => {
    if (pattern === "dropdown") {
      return reduceMotion
        ? {}
        : {
            initial: { opacity: 0, scale: 0.95 },
            animate: { opacity: 1, scale: 1 },
            exit: { opacity: 0, scale: 0.95 },
            transition: { type: "tween", duration: 0.15, ease: "easeOut" } satisfies Transition,
          };
    }
    if (reduceMotion) return {};
    const axis = direction === "up" ? "y" : "x";
    return {
      initial: { [axis]: "100%" },
      animate: { [axis]: 0 },
      exit: { [axis]: "100%" },
      transition: { type: "tween", duration: 0.3, ease: "easeOut" } satisfies Transition,
    };
  }, [pattern, direction, reduceMotion]);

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

      <AnimatePresence>
        {open && (
          <div className={container}>
            <motion.div
              ref={panelRef}
              tabIndex={-1}
              aria-label="Mobile menu"
              className={panel}
              {...panelMotion}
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
                        "rounded-lg px-3 py-2 text-sm transition-colors border-b outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                        isActive ? "bg-secondary text-secondary-foreground" : "text-foreground hover:bg-muted",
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
                    <Button key={action.href} asChild variant={action.variant} className="w-full">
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
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

function HeaderContent({
  logo,
  navLinks,
  activeId,
  actions,
  showThemeToggle,
  isCenteredBar,
  config,
}: {
  logo: HeaderLogo;
  navLinks: HeaderNavLink[];
  activeId: string | null;
  actions?: HeaderAction[];
  showThemeToggle?: boolean;
  isCenteredBar: boolean;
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

  if (isCenteredBar) {
    return (
      <>
        {/* Centered — desktop/tablet only (md+) */}
        <div className="hidden justify-center gap-4 md:flex">
          <Logo logo={logo} />
          {rightGroup}
        </div>

        {/* Fallback — mobile, regardless of variant */}
        <div className="flex items-center justify-between gap-4 md:hidden">
          <Logo logo={logo} />
          {rightGroup}
        </div>
      </>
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
 * and styling selected from config.
 */
export function Header({ config, className }: { config: HeaderConfig; className?: string }) {
  const { logo, navLinks, actions, showThemeToggle } = config;
  const { variant, roundness, transparency } = config.desktop;

  const navIds = React.useMemo(() => navLinks.map((l) => l.href.replace("#", "")).filter(Boolean), [navLinks]);
  const activeId = useReachedSection(navIds);

  const isTranslucent = variant === "floating-card" || transparency === "transparent" || transparency === "low";
  const scrolledPastHero = useScrolledPastHero(isTranslucent);

  const surface = React.useMemo(() => {
    if (variant !== "floating-card") {
      const base = DESKTOP_VARIANTS[variant];
      if (variant === "bar-full" || variant === "bar-contained" || variant === "bar-centered") {
        const level = transparency && transparency in BAR_TRANSPARENCY ? transparency : "medium";
        const effective = scrolledPastHero && level !== "opaque" ? "opaque" : level;
        return cn(base, BAR_TRANSPARENCY[effective]);
      }
      return base;
    }
    const radius = roundness && roundness in FLOATING_CARD_ROUNDNESS ? roundness : "lg";
    return cn(
      DESKTOP_VARIANTS[variant],
      scrolledPastHero && "bg-background shadow-md",
      FLOATING_CARD_ROUNDNESS[radius],
    );
  }, [variant, roundness, transparency, scrolledPastHero]);

  const isCenteredBar = variant === "bar-centered";

  return (
    <header data-slot="header" data-variant={variant} className={cn("fixed inset-x-0 top-0 z-50", className)}>
      <div className={cn(surface, "transition-colors duration-300")}>
        <div className={DESKTOP_CONTENT[variant]}>
          <HeaderContent
            logo={logo}
            navLinks={navLinks}
            activeId={activeId}
            actions={actions}
            showThemeToggle={showThemeToggle}
            isCenteredBar={isCenteredBar}
            config={config}
          />
        </div>
      </div>
    </header>
  );
}
