import { Paragraph } from "../components/typography";
import { cn } from "../lib/utils";

/**
 * Footer placeholder.
 *
 * Rendered from the page layout (chrome), not from `config.sections`.
 * Task 7 replaces this with the real footer (brand block, link columns,
 * social links, copyright).
 */
export function Footer({ className }: { className?: string }) {
  return (
    <footer className={cn("py-16", className)}>
      <Paragraph size="sm">footer</Paragraph>
    </footer>
  );
}
