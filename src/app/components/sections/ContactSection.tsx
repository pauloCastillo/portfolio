"use client";

import { useEffect, useState, type FormEvent } from "react";
import axios from "axios";
import { ScrollReveal, ScaleIn, StaggerContainer, StaggerItem } from "@/shared/ui/ScrollReveal";
import { useLocale } from "~/lib/LocaleProvider";

type ContactSectionProps = {
  defaultServiceType?: string | null;
  heading?: string;
};

type SubmissionState = "idle" | "success" | "error" | "rate-limit";

export default function ContactSection({
  defaultServiceType = null,
  heading,
}: ContactSectionProps) {
  const { t } = useLocale();
  const [serviceType, setServiceType] = useState(defaultServiceType ?? "");
  const [submissionState, setSubmissionState] = useState<SubmissionState>("idle");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const socials = [
    { name: "GitHub", url: "https://github.com/pauloCastillo" },
    { name: "LinkedIn", url: "https://www.linkedin.com/in/paulocastillomonroy" },
  ];

  useEffect(() => {
    setServiceType(defaultServiceType ?? "");
  }, [defaultServiceType]);

  async function submitContactMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setIsSubmitting(true);
    setSubmissionState("idle");
    const formData = new FormData(form);

    try {
      await axios.post("/api/contact", {
        name: String(formData.get("name") ?? "").trim(),
        email: String(formData.get("email") ?? "").trim(),
        service_type: serviceType || null,
        body: String(formData.get("body") ?? "").trim(),
        website: String(formData.get("website") ?? ""),
      });
      form.reset();
      setServiceType("");
      setSubmissionState("success");
    } catch (error) {
      const status = axios.isAxiosError(error) ? error.response?.status : undefined;
      setSubmissionState(status === 429 ? "rate-limit" : "error");
    } finally {
      setIsSubmitting(false);
    }
  }

  const feedback = {
    success: t.contact.success,
    error: t.contact.error,
    "rate-limit": t.contact.rateLimit,
  } as const;

  return (
    <section id="contacto" className="max-w-[1100px] mx-auto px-10 max-md:px-5 py-20 max-md:py-14 scroll-mt-24">
      <ScaleIn>
        <div className="bg-surface border border-border rounded-2xl p-12 max-md:p-6">
          <ScrollReveal direction="none">
            <p className="font-mono text-xs text-cyan uppercase tracking-[0.08em] mb-4">
              {t.contact.label}
            </p>
          </ScrollReveal>
          <ScrollReveal delay={0.1}>
            <h2 className="text-[clamp(1.5rem,4vw,2rem)] font-semibold mb-3">
              {heading ?? t.contact.title}
            </h2>
          </ScrollReveal>
          <ScrollReveal delay={0.2}>
            <p className="text-base text-muted max-w-[520px] leading-relaxed mb-8">
              {t.contact.description}
            </p>
          </ScrollReveal>
          <form onSubmit={submitContactMessage} className="grid gap-5 max-w-2xl" aria-label={t.contact.title}>
            <div className="grid sm:grid-cols-2 gap-5">
              <label className="grid gap-2 text-sm text-text">
                {t.contact.name}
                <input
                  name="name"
                  autoComplete="name"
                  required
                  maxLength={255}
                  className="rounded-lg border border-border bg-void px-4 py-3 text-text outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                />
              </label>
              <label className="grid gap-2 text-sm text-text">
                {t.contact.email}
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="rounded-lg border border-border bg-void px-4 py-3 text-text outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                />
              </label>
            </div>
            <label className="grid gap-2 text-sm text-text">
              {t.contact.service}
              <select
                name="service_type"
                value={serviceType}
                onChange={(event) => setServiceType(event.target.value)}
                className="rounded-lg border border-border bg-void px-4 py-3 text-text outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              >
                <option value="">{t.contact.servicePlaceholder}</option>
                {t.contact.serviceOptions.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm text-text">
              {t.contact.message}
              <textarea
                name="body"
                required
                rows={5}
                maxLength={5000}
                className="resize-y rounded-lg border border-border bg-void px-4 py-3 text-text outline-none focus-visible:ring-2 focus-visible:ring-cyan"
              />
            </label>
            <label aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
              {t.contact.honeypot}
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-lg bg-cyan px-6 py-3 font-medium text-[#0f1117] transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan disabled:cursor-wait disabled:opacity-60"
              >
                {isSubmitting ? t.contact.sending : t.contact.send}
              </button>
              {submissionState !== "idle" && (
                <p role="status" aria-live="polite" className={`text-sm ${submissionState === "success" ? "text-cyan" : "text-rose-300"}`}>
                  {feedback[submissionState]}
                </p>
              )}
            </div>
          </form>
          <StaggerContainer>
            <div className="flex flex-wrap gap-3 mt-10">
              {socials.map((social) => (
                <StaggerItem key={social.name}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex rounded-lg border border-border px-4 py-2 text-sm text-muted transition-colors hover:border-cyan hover:text-cyan focus-visible:outline-2 focus-visible:outline-cyan"
                  >
                    {social.name}
                  </a>
                </StaggerItem>
              ))}
            </div>
          </StaggerContainer>
        </div>
      </ScaleIn>
    </section>
  );
}
