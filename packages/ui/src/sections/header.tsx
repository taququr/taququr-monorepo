import { cn } from "../lib/utils";

/**
 * Header placeholder.
 *
 * Rendered from the page layout (chrome), not from `config.sections`.
 * Task 4 replaces this with the real floating-pill navbar.
 */
export function Header({ className }: { className?: string }) {
  return (
    <header className={cn("py-16", className)}>
      <p>header</p>
    </header>
  );
}
