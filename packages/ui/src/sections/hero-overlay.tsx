import { cn } from "../lib/utils";
import type { HeroOverlayPreset } from "./types";

/**
 * Shared tint/overlay layer for media backgrounds.
 *
 * A single reusable layer used by both `image` and `video` backgrounds so the
 * same "dampen the photo" behavior is consistent. The preset controls how much
 * of the media shows through:
 *
 * - `none`   — no tint (media at full strength)
 * - `light`  — a light wash (helps lift a dark image)
 * - `medium` — a balanced tint
 * - `dark`   — a strong darken (tames a bright photo)
 *
 * The layer is decorative and sits *behind* the hero content.
 */
const OVERLAY_CLASSES: Record<HeroOverlayPreset, string> = {
  none: "",
  light: "bg-white/20",
  medium: "bg-black/40",
  dark: "bg-black/60",
};

/**
 * Renders a full-bleed tint layer behind the hero content.
 *
 * @param preset the overlay strength to apply
 * @param className extra classes (e.g. to add a gradient on top of the tint)
 */
export function HeroOverlay({ preset = "none", className }: { preset?: HeroOverlayPreset; className?: string }) {
  if (preset === "none") {
    return null;
  }

  return (
    <div
      data-slot="hero-overlay"
      data-variant={preset}
      aria-hidden
      className={cn("absolute inset-0", OVERLAY_CLASSES[preset], className)}
    />
  );
}
