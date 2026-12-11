import HeroSection from "@/shared/ui/Heroe";
import ServicesSummarySection from "@/components/sections/ServicesSummarySection";
import SuperMoxieSpotlight from "@/components/sections/SuperMoxieSpotlight";
import ProjectsSection from "@/components/sections/ProjectsSection";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import StackSection from "@/shared/ui/StackSection";
import ProcessSection from "@/components/sections/ProcessSection";
import ValuesSection from "@/components/sections/ValuesSection";
import AboutSection from "@/components/sections/AboutSection";
import BlogSection from "@/components/sections/BlogSection";
import ContactSection from "@/components/sections/ContactSection";

/**
 * Home de audiencia dual: propuesta comercial temprana (servicios, caso,
 * proyectos, testimonios) y recorrido de producto/proceso después, con
 * `#contacto` siempre al final. Orden fijado por `public-home` (tasks 5.2).
 */
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <hr className="border-t border-border" />
      <ServicesSummarySection />
      <hr className="border-t border-border" />
      <SuperMoxieSpotlight />
      <ProjectsSection />
      <TestimonialsSection />
      <hr className="border-t border-border" />
      <ProcessSection />
      <ValuesSection />
      <hr className="border-t border-border" />
      <AboutSection />
      <hr className="border-t border-border" />
      <BlogSection />
      <hr className="border-t border-border" />
      <ContactSection />
    </>
  );
}
