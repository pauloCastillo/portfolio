"use client";

import Link from "next/link";
import type { Experience, Skill } from "@/types/general";
import { useLocale } from "~/lib/LocaleProvider";
import { STATIC_SKILL_NAMES } from "~/lib/static-skill-names";

type CvPageContentProps = {
  experiences: Experience[];
  skills: Skill[];
  hasPdf: boolean;
};

export default function CvPageContent({ experiences, skills, hasPdf }: CvPageContentProps) {
  const { locale, t } = useLocale();
  const displayedSkills = skills.length > 0 ? skills.map((skill) => skill.name) : STATIC_SKILL_NAMES;
  const monthFormatter = new Intl.DateTimeFormat(locale, { month: "short", year: "numeric", timeZone: "UTC" });

  function formatDate(date: string) {
    return monthFormatter.format(new Date(date));
  }

  return (
    <div className="mx-auto max-w-5xl px-8 py-20 max-md:px-5 max-md:py-14">
      <header className="grid gap-10 border-b border-border pb-14 md:grid-cols-[1fr_auto] md:items-end">
        <div className="max-w-3xl">
          <p className="mb-5 font-mono text-sm text-cyan">{t.cvPage.eyebrow}</p>
          <h1 className="text-[clamp(3rem,8vw,6rem)] font-semibold leading-none tracking-[-0.055em]">{t.cvPage.title}</h1>
          <p className="mt-5 text-xl text-indigo">{t.cvPage.role}</p>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted">{t.cvPage.description}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href="https://github.com/pauloCastillo" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-border px-4 py-2.5 text-sm text-text hover:border-cyan focus-visible:outline-2 focus-visible:outline-cyan">GitHub</a>
          <a href="https://www.linkedin.com/in/paulocastillomonroy" target="_blank" rel="noopener noreferrer" className="rounded-lg border border-border px-4 py-2.5 text-sm text-text hover:border-cyan focus-visible:outline-2 focus-visible:outline-cyan">LinkedIn</a>
          {hasPdf && <a href={ locale === "en" ? "/assets/CV_Paulo_Castillo_EN.pdf" : "/assets/CV_Paulo_Castillo_ES.pdf" } download className="rounded-lg bg-cyan px-4 py-2.5 text-sm font-medium text-[#0f1117] hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan">{t.cvPage.download}</a>}
        </div>
      </header>

      <div className="grid gap-14 py-14 md:grid-cols-[1.35fr_0.65fr]">
        {experiences.length > 0 && (
          <section aria-labelledby="cv-experience-heading">
            <h2 id="cv-experience-heading" className="mb-8 text-2xl font-semibold">{t.cvPage.experience}</h2>
            <ol className="relative space-y-8 border-l border-border pl-7">
              {experiences.map((experience) => (
                <li key={experience.id} className="relative">
                  <span aria-hidden="true" className="absolute left-[-2.05rem] top-1.5 h-3 w-3 rounded-full border-2 border-cyan bg-void" />
                  <p className="font-mono text-xs text-cyan">
                    {formatDate(experience.start_date)} — {experience.end_date ? formatDate(experience.end_date) : t.cvPage.current}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold">{experience.role}</h3>
                  <p className="mt-1 text-sm text-indigo">{experience.company}</p>
                  <p className="mt-3 whitespace-pre-line text-sm leading-6 text-muted">{experience.description}</p>
                  {experience.url && <a href={experience.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm text-cyan underline underline-offset-4">{experience.url}</a>}
                </li>
              ))}
            </ol>
          </section>
        )}
        <section aria-labelledby="cv-skills-heading" className={experiences.length === 0 ? "md:col-span-2" : ""}>
          <h2 id="cv-skills-heading" className="mb-8 text-2xl font-semibold">{t.cvPage.skills}</h2>
          <ul className="flex flex-wrap gap-2.5">
            {displayedSkills.map((skillName) => (
              <li key={skillName} className="rounded-full border border-border bg-surface px-3.5 py-2 text-sm text-muted">{skillName}</li>
            ))}
          </ul>
        </section>
      </div>

      <footer className="border-t border-border pt-7 text-sm text-muted">
        <Link href="/servicios" className="text-cyan underline underline-offset-4">{t.nav.services}</Link>
      </footer>
    </div>
  );
}
