"use client";

import { useEffect, useMemo, useState } from "react";
import TiltCard from "@/shared/ui/TiltCard";
import SectionHeading from "@/shared/ui/SectionHeading";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/shared/ui/ScrollReveal";
import testimonialService, { type Testimonial } from "~/services/testimonial";
import { useLocale } from "~/lib/LocaleProvider";

/**
 * Feed público de testimonios. Render condicional (D5): sin testimonios
 * publicados la sección es `null` — nunca muestra placeholders.
 */
export default function TestimonialsSection() {
  const { t } = useLocale();
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  const service = useMemo(() => testimonialService(), []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await service.getPublishedTestimonials();
        if (!cancelled) setTestimonials(data);
      } catch {
        // Sin feed disponible: la sección queda oculta (mismo criterio que vacío).
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [service]);

  if (testimonials.length === 0) return null;

  return (
    <section
      id="testimonios"
      className="max-w-275 mx-auto px-8 max-md:px-5 py-20 max-md:py-14"
    >
      <ScrollReveal>
        <SectionHeading
          label={t.testimonials.label}
          title={t.testimonials.title}
          description={t.testimonials.description}
        />
      </ScrollReveal>

      <StaggerContainer>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {testimonials.map((testimonial) => (
            <StaggerItem key={testimonial.id} className="h-full">
              <TiltCard className="h-full">
                <figure className="h-full bg-surface border border-border rounded-xl p-7 flex flex-col gap-4 transition-colors duration-300 hover:border-cyan/40">
                  <blockquote className="text-sm text-muted leading-[1.7]">
                    &ldquo;{testimonial.body}&rdquo;
                  </blockquote>
                  <figcaption className="mt-auto">
                    <p className="text-[15px] font-semibold text-text">
                      {testimonial.author_name}
                    </p>
                    {testimonial.author_role && (
                      <p className="font-mono text-xs text-cyan mt-1">
                        {testimonial.author_role}
                      </p>
                    )}
                  </figcaption>
                </figure>
              </TiltCard>
            </StaggerItem>
          ))}
        </div>
      </StaggerContainer>
    </section>
  );
}
