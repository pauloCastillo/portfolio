"use client";

import Link from "next/link";
import Image from "next/image";
import { useLocale } from "~/lib/LocaleProvider";

export default function SuperMoxieSpotlight() {
  const { locale } = useLocale();
  return (
    <section id="proyectos" className="max-w-275 mx-auto px-8 max-md:px-5 pt-20 max-md:pt-14">
      <Link href="/projects/supermoxie" className="group block rounded-2xl border border-cyan/25 bg-surface transition-colors hover:border-cyan/60 focus-visible:outline-2 focus-visible:outline-cyan">
        <div className="relative overflow-hidden rounded-lg bg-void h-48 md:h-72 mx-5 mt-5">
          <Image
            src="/images/supermoxie-brand.png"
            alt="SuperMoxie"
            fill
            sizes="(max-width: 768px) 100vw, 60vw"
            className="object-cover"
            loading="eager"
          />
        </div>
        <div className="p-8 md:p-12">
          <p className="font-mono text-xs text-cyan uppercase tracking-widest mb-5">
          {locale === "es" ? "Caso principal · Producto publicado" : "Featured case · Live product"}
        </p>
        <h2 className="text-[clamp(1.8rem,4vw,3rem)] font-semibold mb-4 group-hover:text-cyan transition-colors">SuperMoxie</h2>
        <p className="max-w-2xl text-muted leading-relaxed mb-6">
          {locale === "es"
            ? "Un marketplace y supermercado digital. Mi trabajo fullstack dentro de MoxieMarket abarcó la plataforma de principio a fin, incluido el reto de separar la operación de las tiendas y la administración central."
            : "A marketplace and digital supermarket. My fullstack work within MoxieMarket covered the platform end to end, including the challenge of separating store operations from central administration."}
        </p>
        <span className="font-mono text-sm text-cyan">{locale === "es" ? "Leer el caso →" : "Read the case →"}</span>
        </div>
      </Link>
    </section>
  );
}
