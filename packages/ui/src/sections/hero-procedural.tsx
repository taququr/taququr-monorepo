import * as React from "react";
import { useTheme } from "next-themes";
import { cn } from "../lib/utils";
import type {
  HeroPaletteColor,
  HeroProceduralEffect,
  HeroProceduralPalette,
} from "./types";

/**
 * Procedural backgrounds for the `procedural` hero background (part E).
 *
 * Three effects, all config-driven:
 *
 * - `aurora`        — a few large, blurred color blobs drifting slowly (CSS).
 * - `mesh-gradient` — a denser grid of blurred blobs that scale/move (CSS).
 * - `noise`         — flowing film grain: a small canvas redrawn per frame
 *                     with fresh random pixels (canvas + rAF).
 *
 * Animation decision (5e.5): aurora / mesh-gradient use CSS keyframes (cheap,
 * GPU-composited, no JS per frame); `noise` uses a small canvas because a
 * flowing grain can't be done with pure CSS. When `prefers-reduced-motion` is
 * set, every effect renders a static frame (5e.6) — no animation.
 */

/** Map a speed setting to a CSS animation duration (milliseconds). */
const SPEED_MS: Record<"slow" | "medium" | "fast", number> = {
  slow: 22000,
  medium: 14000,
  fast: 8000,
};

/** Keyframes for the procedural backgrounds (injected once into <head>). */
const KEYFRAMES = `
@keyframes hero-blob-drift {
  0%   { transform: translate(0%, 0%) scale(1); }
  33%  { transform: translate(8%, -6%) scale(1.12); }
  66%  { transform: translate(-6%, 8%) scale(0.92); }
  100% { transform: translate(0%, 0%) scale(1); }
}
`;

let keyframesInjected = false;
/** Inject the procedural keyframes once (no-op after the first call). */
function injectKeyframes() {
  if (keyframesInjected || typeof document === "undefined") return;
  const style = document.createElement("style");
  style.setAttribute("data-slot", "hero-procedural-styles");
  style.textContent = KEYFRAMES;
  document.head.appendChild(style);
  keyframesInjected = true;
}

/** Resolve one palette entry against the active scheme. */
function resolveColor(
  value: HeroPaletteColor,
  scheme: "light" | "dark",
): string {
  return typeof value === "string" ? value : value[scheme];
}

/** Theme palette for the procedural backdrop. Plain strings stay
 * theme-agnostic; per-scheme pairs follow the active scheme. */
function resolvePalette(
  palette?: HeroProceduralPalette,
  scheme: "light" | "dark" = "dark",
) {
  return {
    primary: palette?.primary
      ? resolveColor(palette.primary, scheme)
      : "var(--primary)",
    secondary: palette?.secondary
      ? resolveColor(palette.secondary, scheme)
      : "oklch(0.62 0.19 259)",
  };
}

/** Hydration-safe scheme resolution. `next-themes` leaves `resolvedTheme`
 * undefined during SSR, so server + pre-mount renders fall back to the dark
 * palette (= today's shipped look); once mounted, the correct scheme is
 * applied. Consuming the theme context also makes HeroProcedural re-render
 * on every toggle, so the backdrop re-resolves live. */
export function useScheme(): "light" | "dark" {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  return mounted && (resolvedTheme === "dark" || resolvedTheme === "light")
    ? resolvedTheme
    : "dark";
}

/**
 * The flowing noise background: a tiny canvas redrawn with fresh random
 * grain every few frames (a classic film-grain cadence), scaled up to cover
 * the hero by CSS. Speed controls how fast the grain churns; under reduced
 * motion a single static frame is drawn instead.
 *
 * Only the small tile is redrawn per frame — full-bleed coverage and blending
 * onto the backdrop are handled by the browser, so the per-frame cost stays
 * tiny regardless of hero size.
 */

/** Edge length (px) of the noise canvas. Kept small; CSS scales it up. */
const NOISE_TILE_SIZE = 128;

/** How long each grain frame is held, per speed setting (ms). */
const NOISE_FRAME_MS: Record<"slow" | "medium" | "fast", number> = {
  slow: 200,
  medium: 100,
  fast: 45,
};

/** Peak alpha of a grain pixel — keeps the effect a subtle overlay. */
const NOISE_MAX_ALPHA = 90;

function HeroNoise({
  speed,
  reducedMotion,
}: {
  speed: "slow" | "medium" | "fast";
  reducedMotion: boolean;
}) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = NOISE_TILE_SIZE;
    canvas.width = size;
    canvas.height = size;

    // Pixel buffer allocated once and refilled per frame (no reallocations).
    const image = ctx.createImageData(size, size);
    const data = image.data;

    const draw = () => {
      for (let i = 0; i < data.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        // Random per-pixel alpha varies grain density; the cap keeps it
        // subtle, and low-alpha pixels let the hero backdrop show through.
        data[i + 3] = (Math.random() * NOISE_MAX_ALPHA) | 0;
      }
      ctx.putImageData(image, 0, 0);
    };

    if (reducedMotion) {
      draw();
      return undefined;
    }

    const frameMs = NOISE_FRAME_MS[speed];
    let rafId = 0;
    let last = 0;
    const tick = (now: number) => {
      if (now - last >= frameMs) {
        draw();
        last = now;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
  }, [speed, reducedMotion]);

  return (
    <div
      data-slot="hero-procedural"
      data-variant="noise"
      aria-hidden
      className="absolute inset-0 overflow-hidden"
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}

/**
 * Renders a single blurred color blob (used by aurora / mesh-gradient).
 */
function ProceduralBlob({
  className,
  color,
  style,
  reducedMotion,
  duration,
}: {
  className: string;
  color: string;
  style?: React.CSSProperties;
  reducedMotion: boolean;
  duration: number;
}) {
  return (
    <div
      aria-hidden
      className={cn("absolute rounded-full blur-3xl", className)}
      style={{
        ...style,
        background: color,
        animation: reducedMotion
          ? undefined
          : `hero-blob-drift ${duration}ms ease-in-out infinite`,
      }}
    />
  );
}

/**
 * The animated aurora: a few large, softly blurred blobs drifting.
 */
function HeroAurora({
  palette,
  speed,
  reducedMotion,
}: {
  palette: { primary: string; secondary: string };
  speed: "slow" | "medium" | "fast";
  reducedMotion: boolean;
}) {
  const duration = SPEED_MS[speed];
  const [p, s] = [palette.primary, palette.secondary];

  return (
    <div
      data-slot="hero-procedural"
      data-variant="aurora"
      aria-hidden
      className="absolute inset-0 overflow-hidden"
    >
      <ProceduralBlob
        className="-left-1/4 -top-1/4 h-[150%] w-[150%]"
        color={p}
        duration={duration}
        reducedMotion={reducedMotion}
        style={{ opacity: 0.55 }}
      />
      <ProceduralBlob
        className="-right-1/4 -top-1/3 h-[130%] w-[130%]"
        color={s}
        duration={duration}
        reducedMotion={reducedMotion}
        style={{
          opacity: 0.5,
          animationDelay: `-${Math.round(duration / 3)}ms`,
        }}
      />
      <ProceduralBlob
        className="left-1/3 -bottom-1/3 h-[120%] w-[120%]"
        color={p}
        duration={duration}
        reducedMotion={reducedMotion}
        style={{
          opacity: 0.4,
          animationDelay: `-${Math.round(duration / 2)}ms`,
        }}
      />
    </div>
  );
}

/**
 * The mesh gradient: a denser grid of smaller blurred blobs that scale/move.
 */
function HeroMeshGradient({
  palette,
  speed,
  reducedMotion,
}: {
  palette: { primary: string; secondary: string };
  speed: "slow" | "medium" | "fast";
  reducedMotion: boolean;
}) {
  const duration = SPEED_MS[speed];
  const [p, s] = [palette.primary, palette.secondary];
  const half = Math.round(duration / 2);

  return (
    <div
      data-slot="hero-procedural"
      data-variant="mesh-gradient"
      aria-hidden
      className="absolute inset-0 overflow-hidden"
    >
      <ProceduralBlob
        className="left-0 top-0 h-[110%] w-[70%]"
        color={p}
        duration={duration}
        reducedMotion={reducedMotion}
        style={{ opacity: 0.5 }}
      />
      <ProceduralBlob
        className="right-0 top-0 h-[110%] w-[70%]"
        color={s}
        duration={duration}
        reducedMotion={reducedMotion}
        style={{ opacity: 0.5, animationDelay: `-${half}ms` }}
      />
      <ProceduralBlob
        className="left-0 bottom-0 h-[110%] w-[70%]"
        color={s}
        duration={duration}
        reducedMotion={reducedMotion}
        style={{
          opacity: 0.5,
          animationDelay: `-${Math.round(duration / 4)}ms`,
        }}
      />
      <ProceduralBlob
        className="right-0 bottom-0 h-[110%] w-[70%]"
        color={p}
        duration={duration}
        reducedMotion={reducedMotion}
        style={{
          opacity: 0.5,
          animationDelay: `-${Math.round((3 * duration) / 4)}ms`,
        }}
      />
    </div>
  );
}

/**
 * The procedural background layer. Chooses the effect from config, resolves the
 * palette, and renders a static frame when reduced motion is preferred.
 */
export function HeroProcedural({
  effect,
  palette,
  speed = "medium",
  reducedMotion,
}: {
  effect: HeroProceduralEffect;
  palette?: HeroProceduralPalette;
  speed?: "slow" | "medium" | "fast";
  reducedMotion: boolean;
}) {
  const scheme = useScheme();
  const colors = resolvePalette(palette, scheme);

  // Inject the shared keyframes once for the lifetime of the page.
  React.useEffect(() => {
    injectKeyframes();
  }, []);

  switch (effect) {
    case "aurora":
      return (
        <HeroAurora
          palette={colors}
          speed={speed}
          reducedMotion={reducedMotion}
        />
      );

    case "mesh-gradient":
      return (
        <HeroMeshGradient
          palette={colors}
          speed={speed}
          reducedMotion={reducedMotion}
        />
      );

    case "noise":
      return <HeroNoise speed={speed} reducedMotion={reducedMotion} />;
  }
}
