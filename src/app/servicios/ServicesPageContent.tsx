"use client";

import { useRef, useState } from "react";
import ContactSection from "@/components/sections/ContactSection";
import { useLocale } from "~/lib/LocaleProvider";

export default function ServicesPageContent() {
  const { t } = useLocale();
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const contactSection = useRef<HTMLDivElement>(null);

  function chooseService(service: string) {
    setSelectedService(service);
    window.setTimeout(() => contactSection.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  }

  return (
    <>
      <section className="mx-auto max-w-6xl px-8 py-24 max-md:px-5 max-md:py-16">
        <div className="max-w-3xl">
          <p className="mb-5 font-mono text-sm text-cyan">{t.servicesPage.eyebrow}</p>
          <h1 className="max-w-3xl text-[clamp(2.5rem,6vw,5rem)] font-semibold leading-[1.02] tracking-[-0.045em]">
            {t.servicesPage.title}
          </h1>
          <p className="mt-7 max-w-2xl text-lg leading-8 text-muted">{t.servicesPage.description}</p>
        </div>
        <div className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-3">
          {t.servicesPage.items.map((service, index) => (
            <article key={service.id} className="flex min-h-full flex-col bg-surface p-7 md:p-8">
              <span className="mb-7 inline-flex h-10 w-10 items-center justify-center rounded-full border border-cyan/30 font-mono text-sm text-cyan">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h2 className="text-xl font-semibold">{service.title}</h2>
              <p className="mt-3 min-h-20 text-sm leading-6 text-muted">{service.description}</p>
              <ul className="mt-5 flex-1 space-y-3 border-t border-border pt-5 text-sm text-muted">
                {service.deliverables.map((deliverable) => (
                  <li key={deliverable} className="flex gap-3">
                    <span aria-hidden="true" className="mt-0.5 text-cyan">+</span>
                    <span>{deliverable}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => chooseService(t.contact.serviceOptions[index])}
                className="mt-8 w-fit rounded-lg border border-cyan/40 px-4 py-2.5 text-sm font-medium text-cyan transition-colors hover:bg-cyan/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
              >
                {t.servicesPage.cta}
              </button>
            </article>
          ))}
        </div>
      </section>
      <div ref={contactSection}>
        <ContactSection defaultServiceType={selectedService} heading={t.servicesPage.contactTitle} />
      </div>
    </>
  );
}
