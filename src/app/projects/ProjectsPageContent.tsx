"use client";

import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/types/general";
import { useLocale } from "~/lib/LocaleProvider";
import { getPublicMediaUrl } from "~/lib/public-content";

type ProjectsPageContentProps = { projects: Project[] };

function isSuperMoxie(project: Project) {
  return project.title.toLowerCase().includes("supermoxie");
}

export default function ProjectsPageContent({ projects }: ProjectsPageContentProps) {
  const { t } = useLocale();

  return (
    <section className="mx-auto max-w-6xl px-8 py-24 max-md:px-5 max-md:py-16">
      <header className="mb-14 max-w-3xl">
        <p className="mb-5 font-mono text-sm text-cyan">{t.projectsPage.eyebrow}</p>
        <h1 className="text-[clamp(2.7rem,7vw,5rem)] font-semibold leading-none tracking-[-0.05em]">{t.projectsPage.title}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-muted">{t.projectsPage.description}</p>
      </header>

      {projects.length === 0 ? (
        <p className="border-t border-border py-8 text-sm text-muted">{t.projectsPage.noProjects}</p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {projects.map((project, index) => (
            <article key={project.id} className={`overflow-hidden rounded-2xl border bg-surface ${index === 0 ? "md:col-span-2 border-cyan/30" : "border-border"}`}>
              {project.image_file && (
                <div className={`relative overflow-hidden bg-void ${index === 0 ? "h-56 md:h-[28rem]" : "h-52"}`}>
                  <Image src={getPublicMediaUrl(project.image_file)} alt={project.title} fill sizes={index === 0 ? "100vw" : "(max-width: 768px) 100vw, 50vw"} className="object-cover" />
                </div>
              )}
              <div className="p-7 md:p-9">
                <div className="flex flex-wrap items-start justify-between gap-5">
                  <div>
                    <h2 className="text-2xl font-semibold tracking-tight">{project.title}</h2>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">{project.description}</p>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm">
                    {isSuperMoxie(project) && <Link href="/projects/supermoxie" className="text-cyan underline underline-offset-4">{t.projectsPage.visit}</Link>}
                    {project.project_link && <a href={project.project_link} target="_blank" rel="noopener noreferrer" className="text-cyan underline underline-offset-4">{t.projectsPage.visit}</a>}
                    {project.github_link && <a href={project.github_link} target="_blank" rel="noopener noreferrer" className="text-muted underline underline-offset-4 hover:text-cyan">{t.projectsPage.source}</a>}
                  </div>
                </div>
                {project.tech_stack && <p className="mt-7 border-t border-border pt-5 font-mono text-xs leading-6 text-indigo">{project.tech_stack.split(",").map((technology) => technology.trim()).filter(Boolean).join("  /  ")}</p>}
              </div>
            </article>
          ))}
        </div>
      )}

      {projects.length === 1 && <p className="mt-7 text-center text-sm text-muted">{t.projectsPage.moreSoon}</p>}
    </section>
  );
}
