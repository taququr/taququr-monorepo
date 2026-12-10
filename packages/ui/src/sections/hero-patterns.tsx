import * as React from "react";
import type { HeroSvgPattern } from "./types";

/**
 * SVG pattern library for the `svg-pattern` hero background (part D).
 *
 * Each pattern is a repeating tile drawn inside an SVG `<pattern>`. The tile
 * repeats to fill whatever region the pattern is placed in (`top` / `bottom` /
 * `full`), and the whole layer is dimmed by the configured `opacity` so it
 * reads as a subtle backdrop behind the hero content.
 */

/**
 * The motif drawn inside one tile for each pattern. `color` is the pattern
 * color (already resolved to a concrete value by the caller).
 */
function patternTile(pattern: HeroSvgPattern, color: string): React.ReactNode {
  switch (pattern) {
    case "dots":
      // A single dot per tile → a uniform dot grid.
      return (
        <>
          <circle cx="12" cy="12" r="2" fill={color} />
        </>
      );

    case "grid":
      // Top + left edges of the tile form a grid when the tiles repeat.
      return (
        <>
          <path d="M 0 0 H 40" stroke={color} strokeWidth="1" fill="none" />
          <path d="M 0 0 V 40" stroke={color} strokeWidth="1" fill="none" />
        </>
      );

    case "waves":
      // One full wave (up then down) per tile; periodic, so tiles join
      // seamlessly into stacked wave lines.
      return (
        <>
          <path d="M 0 12 Q 20 4, 40 12 T 80 12" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" />
        </>
      );

    case "geometric":
      // Diamonds that tile into a lattice.
      return (
        <>
          <path d="M 20 0 L 40 20 L 20 40 L 0 20 Z" fill={color} />
        </>
      );

    case "blobs":
      // A couple of organic blobs kept clear of the tile edges so the repeat
      // reads as scattered blobs rather than a hard seam.
      return (
        <>
          <path d="M 30 40 C 45 25, 70 30, 72 50 C 74 70, 55 80, 38 72 C 20 64, 18 52, 30 40 Z" fill={color} />
          <path d="M 85 25 C 95 20, 105 30, 102 42 C 99 52, 88 52, 84 42 C 81 33, 81 28, 85 25 Z" fill={color} />
        </>
      );
  }
}

/** Tile dimensions (width × height) for each pattern. */
const TILE: Record<HeroSvgPattern, { w: number; h: number }> = {
  dots: { w: 24, h: 24 },
  grid: { w: 40, h: 40 },
  waves: { w: 80, h: 24 },
  geometric: { w: 40, h: 40 },
  blobs: { w: 120, h: 120 },
};

/**
 * Renders a full-bleed (or region-bound) SVG pattern behind the hero content.
 *
 * @param pattern the pattern to draw
 * @param color   resolved pattern color (concrete CSS color)
 * @param opacity 0–1 dimming applied to the whole layer (default ~0.1)
 * @param position where the pattern sits: `top`, `bottom`, or `full` coverage
 */
export function HeroPattern({
  pattern,
  color,
  opacity = 0.1,
  position = "full",
}: {
  pattern: HeroSvgPattern;
  color: string;
  opacity?: number;
  position?: "top" | "bottom" | "full";
}) {
  // React.useId is unique per component instance; strip the colons so the id
  // is safe to use in SVG `url(#id)` references.
  const id = React.useId().replace(/:/g, "");
  const patternId = `hero-pattern-${id}`;
  const tile = TILE[pattern];

  const positionClass =
    position === "top"
      ? "top-0 left-0 right-0 h-[60%]"
      : position === "bottom"
        ? "bottom-0 left-0 right-0 h-[60%]"
        : "inset-0";

  const maskImage =
    position === "top"
      ? "linear-gradient(to bottom, black, transparent)"
      : position === "bottom"
        ? "linear-gradient(to top, black, transparent)"
        : undefined;

  return (
    <svg
      data-slot="hero-pattern"
      data-variant={pattern}
      data-position={position}
      aria-hidden
      className={`absolute ${positionClass}`}
      width="100%"
      height="100%"
      style={{ opacity, maskImage, WebkitMaskImage: maskImage }}
    >
      <defs>
        <pattern id={patternId} width={tile.w} height={tile.h} patternUnits="userSpaceOnUse">
          {patternTile(pattern, color)}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}
