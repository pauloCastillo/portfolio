"use client";

import Link from "next/link";
import Image from "next/image";
import { useLocale } from "~/lib/LocaleProvider";

const copy = {
  es: {
    back: "← Volver a proyectos",
    eyebrow: "Caso de estudio · Producto publicado",
    title: "SuperMoxie",
    lead: "Un supermercado digital y marketplace generalista desarrollado por el equipo MoxieMarket.",
    roleLabel: "Mi responsabilidad",
    role: "Participé en el equipo MoxieMarket como desarrollador fullstack y desarrollé la plataforma de principio a fin.",
    challengeLabel: "El reto",
    challenge: "El desafío más complejo fue diseñar un backoffice que permita a cada tienda gestionar su operación y a MoxieMarket administrar el conjunto de negocios con ámbitos y permisos distintos.",
    architectureLabel: "Cómo se construyó",
    architecture: "La experiencia de compra se desarrolló con Nuxt. Sus rutas de servidor integran WordPress y WooCommerce para productos, tiendas, cuentas y pedidos. El backoffice introduce espacios separados para administración central, tiendas y soporte.",
    liveLabel: "Disponible hoy",
    live: "La tienda pública permite explorar categorías, productos y tiendas. La plataforma sigue evolucionando.",
    progressLabel: "En validación",
    progress: "El backoffice multirol está implementado localmente. Su instalación y la verificación de permisos en un entorno de pruebas siguen pendientes; no se presenta aquí como una función operativa en producción.",
    resultsLabel: "Resultados",
    results: "El producto está publicado. Aún no se incluyen cifras de ventas, uso o impacto porque no se han aportado métricas autorizadas para su publicación.",
    visit: "Visitar SuperMoxie ↗",
    visualCaption: "Arte de marca del repositorio de SuperMoxie; no es una captura de la interfaz.",
  },
  en: {
    back: "← Back to projects",
    eyebrow: "Case study · Live product",
    title: "SuperMoxie",
    lead: "A digital supermarket and general marketplace built by the MoxieMarket team.",
    roleLabel: "My responsibility",
    role: "I joined the MoxieMarket team as a fullstack developer and built the platform end to end.",
    challengeLabel: "The challenge",
    challenge: "The hardest challenge was designing a back office that lets each store manage its operation while MoxieMarket administers the wider network with distinct scopes and permissions.",
    architectureLabel: "How it was built",
    architecture: "The shopping experience was built with Nuxt. Its server routes integrate WordPress and WooCommerce for products, stores, accounts, and orders. The back office introduces separate spaces for central administration, stores, and support.",
    liveLabel: "Available today",
    live: "The public storefront lets visitors explore categories, products, and stores. The platform continues to evolve.",
    progressLabel: "Under validation",
    progress: "The multi-role back office has been implemented locally. Installation and permission checks in a test environment are still pending; it is not presented here as a live production feature.",
    resultsLabel: "Results",
    results: "The product is live. Sales, usage, or impact figures are omitted until approved metrics are available for publication.",
    visit: "Visit SuperMoxie ↗",
    visualCaption: "Brand artwork from the SuperMoxie repository; this is not a screenshot of the interface.",
  },
} as const;

export default function SuperMoxiePage() {
  const { locale } = useLocale();
  const c = copy[locale];

  return (
    <article className="max-w-5xl mx-auto px-5 md:px-10 py-16 md:py-24">
      <Link href="/#proyectos" className="font-mono text-sm text-cyan hover:underline">{c.back}</Link>
      <header className="mt-12 mb-16">
        <p className="font-mono text-xs uppercase tracking-widest text-cyan mb-4">{c.eyebrow}</p>
        <h1 className="text-[clamp(2.7rem,7vw,5.5rem)] font-semibold tracking-tight leading-tight mb-5">{c.title}</h1>
        <p className="text-lg md:text-xl text-muted leading-relaxed max-w-3xl">{c.lead}</p>
        <a href="https://moxiemkt.com/" target="_blank" rel="noopener noreferrer" className="inline-flex mt-8 rounded-lg bg-cyan px-6 py-3 text-void font-mono text-sm font-semibold hover:opacity-85">{c.visit}</a>
      </header>
      <figure className="mb-16 overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="relative aspect-video md:aspect-21/9">
          <Image src="/images/supermoxie-brand.png" alt="Arte de marca de SuperMoxie con productos de supermercado" fill sizes="(max-width: 768px) 100vw, 1100px" className="object-cover object-center" />
        </div>
        <figcaption className="px-5 py-3 font-mono text-xs text-muted">{c.visualCaption}</figcaption>
      </figure>
      <div className="grid gap-10 md:grid-cols-[1fr_1.5fr] border-t border-border pt-10 mb-16">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-cyan mb-3">{c.roleLabel}</p>
          <p className="text-muted leading-relaxed">{c.role}</p>
        </div>
        <div>
          <h2 className="text-2xl md:text-3xl font-semibold mb-5">{c.challengeLabel}</h2>
          <p className="text-lg text-muted leading-relaxed">{c.challenge}</p>
        </div>
      </div>
      <section className="rounded-2xl border border-cyan/25 bg-surface p-8 md:p-12 mb-16">
        <p className="font-mono text-xs uppercase tracking-widest text-cyan mb-4">{c.architectureLabel}</p>
        <p className="max-w-3xl text-lg leading-relaxed">{c.architecture}</p>
      </section>
      <div className="grid gap-5 md:grid-cols-2 mb-8">
        <section className="rounded-xl border border-border bg-surface p-7 md:p-9">
          <p className="font-mono text-xs uppercase tracking-widest text-success mb-4">{c.liveLabel}</p>
          <p className="text-muted leading-relaxed">{c.live}</p>
        </section>
        <section className="rounded-xl border border-border bg-surface p-7 md:p-9">
          <p className="font-mono text-xs uppercase tracking-widest text-warning mb-4">{c.progressLabel}</p>
          <p className="text-muted leading-relaxed">{c.progress}</p>
        </section>
      </div>
      <p className="text-sm text-muted leading-relaxed"><strong className="text-text">{c.resultsLabel}.</strong> {c.results}</p>
    </article>
  );
}
