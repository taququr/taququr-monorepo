import Link from "next/link";

import { Button, Heading, Paragraph, SECTION_CONTAINER } from "@taququr/ui";

/**
 * Branded 404 — the not-found UI for unmatched routes (plan Part D · 12.5).
 *
 * Server component (no client JS of its own) rendered inside the root
 * layout, so the Header/Footer/theme chrome wraps it automatically. Shares
 * the site's design language: the `SECTION_CONTAINER` recipe, theme-token
 * colors, generous vertical padding (hero-scale), the two-state responsive
 * scheme (base + one `md:` step, no intermediate tiers), and `@taququr/ui`
 * primitives (`Heading`, `Paragraph`, `Button asChild`).
 *
 * `id="main"` mirrors the home page so the layout's skip-to-content link
 * works on 404 responses too.
 */
export default function NotFound() {
  return (
    <main id="main" className="flex flex-1 flex-col">
      <section
        data-slot="section-not-found"
        className="flex flex-1 items-center py-24 md:py-32"
      >
        <div className={SECTION_CONTAINER}>
          <div
            data-slot="not-found-content"
            className="mx-auto flex max-w-xl flex-col items-center gap-6 text-center"
          >
            <p
              aria-hidden
              data-slot="not-found-code"
              className="font-heading text-7xl font-bold tracking-tight text-muted-foreground/40 md:text-9xl"
            >
              404
            </p>
            <Heading level="h1" data-slot="not-found-heading">
              Page not found
            </Heading>
            <Paragraph
              size="lg"
              data-slot="not-found-message"
              className="max-w-md text-balance"
            >
              The page you&apos;re looking for doesn&apos;t exist or has been
              moved.
            </Paragraph>
            <Button asChild size="lg" data-slot="not-found-home-link">
              <Link href="/">Back to home</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
