"use client";

import SectionHeading from "@/shared/ui/SectionHeading";
import TiltCard from "@/shared/ui/TiltCard";
import {
  ScrollReveal,
  StaggerContainer,
  StaggerItem,
} from "@/shared/ui/ScrollReveal";
import { useLocale } from "~/lib/LocaleProvider";

/**
 * Resumen comercial de servicios en la home. El `id="servicios"` es el
 * destino del anchor in-page de la navbar y del CTA primario del hero.
 */
export default function ServicesSummarySection() {
  const { t } = useLocale();

  return (
    <section
      id="servicios"
      className="max-w-275 mx-auto px-8 max-md:px-5 py-20 max-md:py-14"
    >
      <ScrollReveal>
        <SectionHeading
          label={t.servicesSummary.label}
          title={t.servicesSummary.title}
          description={t.servicesSummary.description}
        />
      </ScrollReveal>

      <StaggerContainer>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {t.servicesSummary.items.map((item) => (
            <StaggerItem key={item.title} className="h-full">
              <TiltCard className="h-full">
                <div className="h-full bg-surface border border-border rounded-xl p-7 flex flex-col gap-3 transition-colors duration-300 hover:border-cyan/40">
                  <h3 className="text-[17px] font-semibold text-text">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted leading-[1.6]">
                    {item.description}
                  </p>
                </div>
              </TiltCard>
            </StaggerItem>
          ))}
        </div>
      </StaggerContainer>
    </section>
  );
}
