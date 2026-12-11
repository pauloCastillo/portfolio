import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SuperMoxie | Caso de estudio | Kastify",
  description:
    "Caso de estudio de Paulo Castillo: desarrollo fullstack del supermercado digital y marketplace SuperMoxie dentro del equipo MoxieMarket.",
};

export default function SuperMoxieLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
