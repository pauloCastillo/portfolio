import type { Metadata } from "next";
import ServicesPageContent from "./ServicesPageContent";

export const metadata: Metadata = {
  title: "Servicios | Kastify",
  description: "Desarrollo de aplicaciones web, modernización de sistemas e integraciones a medida.",
};

export default function ServicesPage() {
  return <ServicesPageContent />;
}
