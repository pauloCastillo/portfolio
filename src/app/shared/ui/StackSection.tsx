"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  useScroll,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from "framer-motion";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import SectionHeading from "./SectionHeading";
import AnimatedSection, { MotionDiv, staggerVariants } from "./AnimatedSection";
import { useLocale } from "~/lib/LocaleProvider";
import { useDocumentVisible } from "@/hooks/useDocumentVisible";
import skillService from "~/services/skill";
import type { Skill } from "@/types/general";
import {
  faHtml5,
  faCss3,
  faJs,
  faSass,
  faReact,
  faVuejs,
  faPython,
  faDocker,
  faGit,
  faFigma,
  faGithub,
  faTailwindCss,
  faTypescript,
  faNode,
  faPostgresql,
  faAndroid,
  faClaude,
} from "@fortawesome/free-brands-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

type StackPill = {
  name: string;
  variant: string;
  icon?: IconDefinition;
};

// Lista estática: fallback cuando la API de skills está vacía o no responde (D6).
const STATIC_SKILLS: StackPill[] = [
  { name: "Html5", variant:"primary", icon: faHtml5 },
  { name: "Css3", variant: "primary", icon: faCss3 },
  { name: "Sass", variant: "primary", icon: faSass },
  { name: "Tailwindcss", variant: "primary", icon: faTailwindCss },
  { name: "JavaScript", variant: "primary", icon: faJs },
  { name: "TypeScript", variant: "primary", icon: faTypescript },
  { name: "React", variant: "primary", icon: faReact },
  { name: "Next.js", variant: "primary" },
  { name: "Node.js", variant: "primary", icon: faNode },
  { name: "Express.js", variant: "primary" },
  { name: "Nest.js", variant: "secondary" },
  { name: "Vue", variant: "primary", icon: faVuejs },
  { name: "Nuxt.js", variant: "primary"},
  { name: "Python", variant: "primary", icon: faPython },
  { name: "React Native", variant: "secondary"},
  { name: "Android", variant: "secondary", icon: faAndroid },
  { name: "PostgreSQL", variant: "default", icon: faPostgresql },
  { name: "MySQL", variant: "default", },
  { name: "MongoDB", variant: "default", },
  { name: "REST APIs", variant: "default"},
  { name: "Git", variant: "default", icon: faGit },
  { name: "Github", variant: "default", icon: faGithub },
  { name: "Figma", variant: "default", icon: faFigma },
  { name: "Docker", variant: "default", icon: faDocker },
  { name: "Open Source", variant: "default" },
  { name: "AI + Claude", variant: "default", icon: faClaude },
];

/**
 * Convierte los skills de la API en pills de la home (D6): si el nombre
 * coincide con la lista estática reutiliza su icono y variante; si no,
 * usa la variante por defecto sin icono.
 */
function toStackPills(apiSkills: Skill[]): StackPill[] {
  return apiSkills.map((apiSkill) => {
    const staticMatch = STATIC_SKILLS.find(
      (staticSkill) =>
        staticSkill.name.toLowerCase() === apiSkill.name.toLowerCase()
    );
    return {
      name: apiSkill.name,
      variant: staticMatch?.variant ?? "default",
      icon: staticMatch?.icon,
    };
  });
}

function DepthPill({
  index,
  progress,
  paused,
  children,
}: {
  index: number;
  progress: MotionValue<number>;
  paused: boolean;
  children: ReactNode;
}) {
  const depth = [22, 12, 5][index % 3];
  const y = useTransform(progress, [0, 1], [depth, -depth]);
  const rotate = useTransform(progress, [0, 1], [0.5, -0.5]);

  return (
    <MotionDiv
      variants={staggerVariants}
      style={paused ? undefined : { y, rotate }}
    >
      {children}
    </MotionDiv>
  );
}

export default function StackSection() {
  const { t } = useLocale();
  const pillsRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const tabVisible = useDocumentVisible();
  const parallaxPaused = Boolean(reduceMotion) || !tabVisible;
  // Estado inicial = lista estática: si la API está vacía o falla, no cambia (D6).
  const [pills, setPills] = useState<StackPill[]>(STATIC_SKILLS);
  const { scrollYProgress } = useScroll({
    target: pillsRef,
    offset: ["start end", "end start"],
  });

  useEffect(() => {
    let cancelled = false;
    skillService()
      .getAll()
      .then((apiSkills) => {
        if (!cancelled && apiSkills.length > 0) {
          setPills(toStackPills(apiSkills));
        }
      })
      .catch(() => {
        // Sin API accesible (p. ej. feed sin publicar): fallback estático.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const pillStyle = (variant: string) => {
    const base = "font-mono text-[13px] px-4 py-1.5 rounded-full border cursor-default transition-all duration-200";
    if (variant === "primary") return `${base} text-cyan border-[rgba(34,211,238,0.25)] bg-surface hover:border-cyan hover:text-cyan`;
    if (variant === "secondary") return `${base} text-indigo border-[rgba(99,102,241,0.25)] bg-surface hover:border-cyan hover:text-cyan`;
    return `${base} text-muted border-border bg-surface hover:border-cyan hover:text-cyan`;
  };

  return (
    <AnimatedSection id="stack" stagger className="max-w-full mx-auto px-10 max-md:px-5 py-20">
      <SectionHeading
        label={t.stack.label}
        title={t.stack.title}
        description={t.stack.description}
      />
      <div
        ref={pillsRef}
        className="flex flex-wrap gap-2.5 [perspective:900px] [transform-style:preserve-3d]"
      >
        {pills.map((skill, index) => (
          <DepthPill
            key={skill.name}
            index={index}
            progress={scrollYProgress}
            paused={parallaxPaused}
          >
            <span className={`${pillStyle(skill.variant)} flex items-center`}>
              {skill.icon && 
                <FontAwesomeIcon icon={skill.icon} size="xl" className="mr-2 max-md:mr-1.5 max-md:text-lg" />
              }
              {skill.name}
            </span>
          </DepthPill>
        ))}
      </div>
    </AnimatedSection>
  );
}
