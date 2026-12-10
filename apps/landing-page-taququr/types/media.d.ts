/**
 * Ambient module declarations for media imports (Turbopack `type: "asset"`
 * rule in `next.config.ts` — importing a file returns its emitted URL string).
 *
 * Images (`.png`, `.jpg`, …) are already covered by Next's generated image
 * types; videos and audio are not, so they get a plain `string` URL here.
 */

declare module "*.mp4" {
  const src: string;
  export default src;
}

declare module "*.webm" {
  const src: string;
  export default src;
}

declare module "*.mov" {
  const src: string;
  export default src;
}