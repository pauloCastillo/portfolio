"use client";

import SectionHeading from "@/shared/ui/SectionHeading";
import TiltCard from "@/shared/ui/TiltCard";
import {
  ScrollReveal,
  StaggerContainer,
  StaggerItem,
} from "@/shared/ui/ScrollReveal";
import { useLocale } from "~/lib/LocaleProvider";

/** Proceso de trabajo en cuatro pasos, en lenguaje ubicuo del negocio. */
export default function ProcessSection() {
  const { t } = useLocale();

  return (
    <section
      id="proceso"
      className="max-w-275 mx-auto px-8 max-md:px-5 py-20 max-md:py-14"
    >
      <ScrollReveal>
        <SectionHeading
          label={t.process.label}
          title={t.process.title}
          description={t.process.description}
        />
      </ScrollReveal>

      <StaggerContainer>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {t.process.steps.map((step, index) => (
            <StaggerItem key={step.title} className="h-full">
              <TiltCard className="h-full">
                <div className="h-full bg-surface border border-border rounded-xl p-7 flex flex-col gap-3 transition-colors duration-300 hover:border-cyan/40">
                  <span className="font-mono text-sm text-cyan">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="text-[17px] font-semibold text-text">
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted leading-[1.6]">
                    {step.description}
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
