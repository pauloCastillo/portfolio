"use client";

import Image from "next/image";
import { createPortal } from "react-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Project } from "@/types/general";
import projectService from "~/services/project";
import { getPublicMediaUrl } from "~/lib/public-content";
import { useLocale } from "~/lib/LocaleProvider";

const FILM_ROWS = 4;

function getProjectYear(project: Project): string {
  const publishedYear = new Date(project.published_date).getFullYear();
  return Number.isNaN(publishedYear) ? "—" : String(publishedYear);
}

function getProjectCategory(project: Project): string {
  return project.tech_stack?.split(",")[0]?.trim() || "Digital";
}

function getProjectClient(project: Project, fallback: string): string {
  const client = project.metrics?.client;
  return typeof client === "string" && client.trim() ? client : fallback;
}

export default function HeroProjectsCarousel() {
  const { locale } = useLocale();
  const service = useMemo(() => projectService(), []);
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const labels = locale === "en"
    ? {
        region: "Featured projects on film",
        open: "Open project details",
        close: "Close project details",
        visit: "Visit project",
        client: "Client",
        year: "Year",
        category: "Category",
        independent: "Independent project",
      }
    : {
        region: "Proyectos destacados en película",
        open: "Abrir detalles del proyecto",
        close: "Cerrar detalles del proyecto",
        visit: "Visitar proyecto",
        client: "Cliente",
        year: "Año",
        category: "Categoría",
        independent: "Proyecto independiente",
      };

  useEffect(() => {
    let isMounted = true;
    service
      .getPublishedProjects()
      .then((publishedProjects) => {
        if (isMounted) setProjects(publishedProjects.filter((project) => project.image_file));
      })
      .catch(() => {
        if (isMounted) setProjects([]);
      });

    return () => {
      isMounted = false;
    };
  }, [service]);

  useEffect(() => {
    if (!selectedProject) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedProject(null);
    };
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
      openerRef.current?.focus();
      openerRef.current = null;
    };
  }, [selectedProject]);

  const projectRows = useMemo(
    () => {
      if (projects.length === 0) return Array.from({ length: FILM_ROWS }, () => [] as Project[]);
      return Array.from({ length: FILM_ROWS }, (_, rowIndex) => {
        const rowProjects = projects.filter((_, projectIndex) => projectIndex % FILM_ROWS === rowIndex);
        return rowProjects.length > 0 ? rowProjects : [projects[rowIndex % projects.length]];
      });
    },
    [projects],
  );

  if (projects.length === 0) return null;

  return (
    <section
      aria-label={labels.region}
      className={`hero-film-scene absolute inset-0 z-0 overflow-hidden ${selectedProject ? "hero-film-scene--paused" : ""}`}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="hero-film-vignette pointer-events-none absolute inset-0 z-10" aria-hidden="true" />
      <div className="hero-film-perspective">
        <div className="hero-film-grid">
          {projectRows.map((rowProjects, rowIndex) => {
            if (rowProjects.length === 0) return null;
            const copiesPerLoop = Math.max(1, Math.ceil(10 / rowProjects.length));
            const loopProjects = Array.from({ length: copiesPerLoop }, () => rowProjects).flat();
            const repeatedProjects = [...loopProjects, ...loopProjects];

            return (
              <div
                className={`hero-filmstrip ${rowIndex % 2 === 1 ? "hero-filmstrip--reverse" : ""} ${isPaused ? "hero-filmstrip--paused" : ""}`}
                key={`film-row-${rowIndex}`}
              >
                <div className="hero-filmstrip-track">
                  {repeatedProjects.map((project, frameIndex) => {
                    // The first full marquee sequence stays interactive; only its
                    // seamless visual copy is hidden from keyboard and assistive tech.
                    const isDuplicate = frameIndex >= loopProjects.length;
                    return (
                      <button
                        aria-label={`${labels.open}: ${project.title}`}
                        aria-hidden={isDuplicate}
                        className="hero-film-frame group"
                        key={`${rowIndex}-${project.id}-${frameIndex}`}
                        onClick={(event) => {
                          if (isDuplicate) return;
                          openerRef.current = event.currentTarget;
                          setSelectedProject(project);
                        }}
                        tabIndex={isDuplicate ? -1 : 0}
                        type="button"
                      >
                        <span className="hero-film-frame-image">
                          <Image
                            alt={project.title}
                            className="object-cover transition duration-500 group-hover:scale-105"
                            fill
                            sizes="(max-width: 768px) 46vw, 24vw"
                            src={getPublicMediaUrl(project.image_file!)}
                            unoptimized
                          />
                          <span className="hero-film-frame-shade" />
                          <span className="hero-film-frame-caption">
                            <span className="hero-film-frame-number">{String((frameIndex % rowProjects.length) + 1).padStart(2, "0")}</span>
                            <span className="line-clamp-1">{project.title}</span>
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {selectedProject && typeof document !== "undefined" && createPortal((
        <div
          className="hero-project-dialog-backdrop"
          onClick={() => setSelectedProject(null)}
          role="presentation"
        >
          <section
            aria-labelledby="hero-project-dialog-title"
            aria-modal="true"
            className="hero-project-dialog"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <button
              aria-label={labels.close}
              className="hero-project-dialog-close"
              onClick={() => setSelectedProject(null)}
              ref={closeButtonRef}
              type="button"
            >
              <span aria-hidden="true">×</span>
            </button>
            <div className="hero-project-dialog-image">
              <Image
                alt={selectedProject.title}
                className="object-cover"
                fill
                priority
                sizes="(max-width: 768px) 92vw, 52vw"
                src={getPublicMediaUrl(selectedProject.image_file!)}
                unoptimized
              />
              <span className="hero-project-dialog-image-shade" />
              <span className="hero-project-dialog-kicker">{getProjectClient(selectedProject, labels.independent)}</span>
            </div>
            <div className="hero-project-dialog-content">
              <div className="hero-project-dialog-meta">
                <span>{labels.client}: {getProjectClient(selectedProject, labels.independent)}</span>
                <span>{labels.year}: {getProjectYear(selectedProject)}</span>
                <span>{labels.category}: {getProjectCategory(selectedProject)}</span>
              </div>
              <h2 id="hero-project-dialog-title">{selectedProject.title}</h2>
              <p>{selectedProject.content?.trim() || selectedProject.description}</p>
              {selectedProject.project_link?.trim() && (
                <a
                  className="hero-project-dialog-visit"
                  href={selectedProject.project_link}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {labels.visit}<span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </section>
        </div>
      ), document.body)}
    </section>
  );
}
