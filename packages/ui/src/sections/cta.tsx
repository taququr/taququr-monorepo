import * as React from "react";
import { Mail, MessageCircle, Phone } from "lucide-react";

import type {
  ContactCtaContent,
  CtaContent,
  EmailCaptureCtaContent,
  MainstreamCtaContent,
  SectionContent,
} from "./types";
import { Button } from "../components/button";
import { FieldError } from "../components/field";
import { Input } from "../components/input";
import { Heading, Paragraph } from "../components/typography";
import { SECTION_CONTAINER } from "../lib/layout";
import { cn } from "../lib/utils";

/**
 * CTA band — one component, three variants.
 *
 * The final-call section that sits right before the footer. One container /
 * spacing / responsive system (the shared band) is reused by every variant;
 * each variant renders its own contents into the `data-slot="cta-content"`
 * slot, selected by the `variant` discriminator — swapping variants requires
 * no code change (mirrors the Hero architecture).
 *
 * Accepts the full `SectionContent` union (so it can live in the registry) and
 * narrows on `content.type`, then on `content.variant`.
 */
export function Cta({ content, className, maxWidth }: { content: SectionContent; className?: string; maxWidth?: string }) {
  if (content.type !== "cta") {
    console.warn("[Cta] received non-cta content — rendering nothing.");
    return null;
  }

  return (
    <section
      id="cta"
      data-slot="section-cta"
      data-variant={content.variant}
      className={cn("w-full border-t border-border bg-muted/50 py-12 md:py-16", className)}
    >
      <div className={cn(SECTION_CONTAINER, maxWidth)}>
        <div
          data-slot="cta-content"
          data-variant={content.variant}
          className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center"
        >
          <CtaVariant content={content} />
        </div>
      </div>
    </section>
  );
}

/**
 * Variant dispatch — narrows on `variant` and renders the matching block.
 * Each block is a pure function of its config; config changes never require
 * code changes here.
 */
function CtaVariant({ content }: { content: CtaContent }) {
  switch (content.variant) {
    case "mainstream":
      return <MainstreamCta content={content} />;
    case "email-capture":
      return <EmailCaptureCta content={content} />;
    case "contact":
      return <ContactCta content={content} />;
  }
}

/* ------------------------------------------------------------------ */
/* Variant: mainstream (6.3)                                           */
/* ------------------------------------------------------------------ */

/**
 * Mainstream CTA: catchphrase headline + optional sub-catchphrase + primary
 * CTA button + optional secondary button (e.g. "learn more").
 *
 * Both buttons render through `@taququr/ui` `Button` with `asChild`; the
 * primary uses its configured variant (default `default`), the secondary
 * falls back to `outline`. Stacks vertically on mobile, row from `md` up.
 */
function MainstreamCta({ content }: { content: MainstreamCtaContent }) {
  return (
    <>
      <Heading level="h2" data-slot="cta-catchphrase" className="max-w-2xl">
        {content.catchphrase}
      </Heading>

      {content.subCatchphrase && (
        <Paragraph size="lg" data-slot="cta-subcatchphrase" className="max-w-xl text-balance text-muted-foreground">
          {content.subCatchphrase}
        </Paragraph>
      )}

      <div data-slot="cta-buttons" className="flex flex-col gap-3 md:flex-row md:items-center">
        <Button asChild variant={content.button.variant ?? "default"} size="lg">
          <a href={content.button.href}>{content.button.label}</a>
        </Button>

        {content.secondaryButton && (
          <Button asChild variant={content.secondaryButton.variant ?? "outline"} size="lg">
            <a href={content.secondaryButton.href}>{content.secondaryButton.label}</a>
          </Button>
        )}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Variant: email-capture (6.4)                                        */
/* ------------------------------------------------------------------ */

type EmailCaptureStatus = "idle" | "submitting" | "success" | "error";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Email-capture CTA: headline + optional subtext + email input + submit
 * button (+ optional privacy note).
 *
 * **UI-only**: validation and
 * success/error feedback are entirely client-side; no request is sent. The
 * real delivery endpoint (Resend or similar) is wired later once a
 * backend/email service exists — the submit handler below is the seam where
 * it lands, so nothing else needs to change at that point.
 */
function EmailCaptureCta({ content }: { content: EmailCaptureCtaContent }) {
  const [email, setEmail] = React.useState("");
  const [status, setStatus] = React.useState<EmailCaptureStatus>("idle");

  const placeholder = content.placeholder ?? "you@example.com";
  const submitLabel = content.submitLabel ?? "Subscribe";

  const isSubmitting = status === "submitting";
  const isInvalid = status === "error";

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!EMAIL_PATTERN.test(email.trim())) {
      setStatus("error");
      return;
    }

    // UI-only: simulate the submitting state, then succeed. No network call.
    // TODO(backend): replace this simulated resolution with the real
    // submission endpoint once an email service exists.
    setStatus("submitting");
    window.setTimeout(() => {
      setStatus("success");
      setEmail("");
    }, 800);
  }

  return (
    <>
      <Heading level="h2" data-slot="cta-headline" className="max-w-2xl">
        {content.headline}
      </Heading>

      {content.subtext && (
        <Paragraph size="lg" data-slot="cta-subtext" className="max-w-xl text-balance text-muted-foreground">
          {content.subtext}
        </Paragraph>
      )}

      <form
        data-slot="cta-email-form"
        onSubmit={handleSubmit}
        noValidate
        className="flex w-full max-w-md flex-col gap-3 md:flex-row md:items-start"
      >
        <div className="flex-1 text-left">
          <Input
            id="cta-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            required
            value={email}
            placeholder={placeholder}
            aria-label="Email address"
            aria-invalid={isInvalid || undefined}
            aria-describedby={isInvalid ? "cta-email-error" : undefined}
            disabled={isSubmitting}
            onChange={(event) => {
              setEmail(event.target.value);
              if (status === "error") setStatus("idle");
            }}
          />
          {isInvalid && (
            <div aria-live="polite">
              <FieldError id="cta-email-error" className="mt-1">
                Please enter a valid email address.
              </FieldError>
            </div>
          )}
        </div>

        <Button type="submit" size="default" disabled={isSubmitting} data-slot="cta-submit">
          {isSubmitting ? "Submitting…" : submitLabel}
        </Button>
      </form>

      <div aria-live="polite" role="status" className="empty:hidden text-sm">
        {status === "success" && (
          <p className="text-emerald-600 dark:text-emerald-400">Thanks! You&apos;re on the list.</p>
        )}
      </div>

      {content.privacyNote && (
        <p data-slot="cta-privacy-note" className="-mt-3 max-w-md text-xs text-muted-foreground">
          {content.privacyNote}
        </p>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Variant: contact (6.5)                                              */
/* ------------------------------------------------------------------ */

const CONTACT_ICONS = {
  mail: Mail,
  phone: Phone,
  "message-circle": MessageCircle,
} as const;

/**
 * Contact CTA: headline + optional subtext (contact prompt) + one or more
 * contact actions from config (`mailto:` / `tel:` / link). Each method renders
 * as a link with its optional lucide icon.
 *
 * "At least one method required" is enforced by the type (non-optional
 * `methods`); an empty array at runtime simply renders no action row.
 */
function ContactCta({ content }: { content: ContactCtaContent }) {
  return (
    <>
      <Heading level="h2" data-slot="cta-headline" className="max-w-2xl">
        {content.headline}
      </Heading>

      {content.subtext && (
        <Paragraph size="lg" data-slot="cta-subtext" className="max-w-xl text-balance text-muted-foreground">
          {content.subtext}
        </Paragraph>
      )}

      {content.methods.length > 0 && (
        <div data-slot="cta-contact-methods" className="flex flex-col items-center gap-3 md:flex-row md:items-stretch">
          {content.methods.map((method) => {
            const Icon = method.icon ? CONTACT_ICONS[method.icon] : undefined;
            return (
              <Button key={`${method.label}-${method.href}`} asChild variant="outline" size="lg">
                <a href={method.href} data-slot="cta-contact-method">
                  {Icon && <Icon aria-hidden />}
                  {method.label}
                </a>
              </Button>
            );
          })}
        </div>
      )}
    </>
  );
}

export type { CtaContent };
