import * as React from "react";
import { cn } from "../lib/utils";
import type { HeroProceduralEffect, HeroProceduralPalette } from "./types";

/**
 * Procedural backgrounds for the `procedural` hero background (part E).
 *
 * Three effects, all config-driven:
 *
 * - `aurora`        — a few large, blurred color blobs drifting slowly (CSS).
 * - `mesh-gradient` — a denser grid of blurred blobs that scale/move (CSS).
 * - `noise`         — a small canvas noise tile that flows across the hero
 *                     (canvas).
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
@keyframes hero-noise-flow {
  0%   { background-position: 0% 0%; }
  100% { background-position: 200% 200%; }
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

/**
 * Resolve the two palette colors to concrete CSS values, falling back to
 * theme tokens when omitted.
 */
function resolvePalette(palette?: HeroProceduralPalette): {
  primary: string;
  secondary: string;
} {
  return {
    primary: palette?.primary ?? "var(--primary)",
    secondary: palette?.secondary ?? "oklch(0.62 0.19 259)",
  };
}

/**
 * Generates a small grayscale noise tile as a data URL (used by `noise`).
 * Generated once and cached across renders.
 */
function useNoiseTile(size = 160): string {
  const ref = React.useRef<string | null>(null);

  if (ref.current === null && typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const image = ctx.createImageData(size, size);
      for (let i = 0; i < image.data.length; i += 4) {
        const v = Math.floor(Math.random() * 255);
        image.data[i] = v;
        image.data[i + 1] = v;
        image.data[i + 2] = v;
        image.data[i + 3] = 255;
      }
      ctx.putImageData(image, 0, 0);
      ref.current = canvas.toDataURL();
    } else {
      ref.current = "";
    }
  }

  return ref.current ?? "";
}

/**
 * The flowing noise background: a small canvas tile repeated as a background
 * image, animated by shifting its position. Static (no shift) under reduced
 * motion.
 */
function HeroNoise({ speed, reducedMotion }: { speed: "slow" | "medium" | "fast"; reducedMotion: boolean }) {
  const tile = useNoiseTile();
  const duration = SPEED_MS[speed];
  const animate = !reducedMotion;

  return (
    <div
      data-slot="hero-procedural"
      data-variant="noise"
      aria-hidden
      className="absolute inset-0 overflow-hidden"
      style={
        animate
          ? {
              backgroundImage: `url(${tile})`,
              backgroundSize: "200% 200%",
              animation: `hero-noise-flow ${duration}ms linear infinite`,
            }
          : {
              backgroundImage: `url(${tile})`,
              backgroundSize: "200% 200%",
            }
      }
    />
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
        animation: reducedMotion ? undefined : `hero-blob-drift ${duration}ms ease-in-out infinite`,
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
    <div data-slot="hero-procedural" data-variant="aurora" aria-hidden className="absolute inset-0 overflow-hidden">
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
        style={{ opacity: 0.5, animationDelay: `-${Math.round(duration / 3)}ms` }}
      />
      <ProceduralBlob
        className="left-1/3 -bottom-1/3 h-[120%] w-[120%]"
        color={p}
        duration={duration}
        reducedMotion={reducedMotion}
        style={{ opacity: 0.4, animationDelay: `-${Math.round(duration / 2)}ms` }}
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
        style={{ opacity: 0.5, animationDelay: `-${Math.round(duration / 4)}ms` }}
      />
      <ProceduralBlob
        className="right-0 bottom-0 h-[110%] w-[70%]"
        color={p}
        duration={duration}
        reducedMotion={reducedMotion}
        style={{ opacity: 0.5, animationDelay: `-${Math.round((3 * duration) / 4)}ms` }}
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
  const colors = resolvePalette(palette);

  // Inject the shared keyframes once for the lifetime of the page.
  React.useEffect(() => {
    injectKeyframes();
  }, []);

  switch (effect) {
    case "aurora":
      return <HeroAurora palette={colors} speed={speed} reducedMotion={reducedMotion} />;

    case "mesh-gradient":
      return <HeroMeshGradient palette={colors} speed={speed} reducedMotion={reducedMotion} />;

    case "noise":
      return <HeroNoise speed={speed} reducedMotion={reducedMotion} />;
  }
}
