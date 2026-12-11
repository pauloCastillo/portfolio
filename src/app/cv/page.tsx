import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import CvPageContent from "./CvPageContent";
import { getPublicExperiences, getPublicSkills } from "~/lib/public-content";

export const metadata: Metadata = {
  title: "CV | Kastify",
  description: "Trayectoria profesional y tecnologías de Paulo Castillo.",
};

export default async function CvPage() {
  const [experiences, skills] = await Promise.all([getPublicExperiences(), getPublicSkills()]);
  const hasPdf = existsSync(join(process.cwd(), "public", "assets", "CV_Paulo_Castillo_EN.pdf")) && existsSync(join(process.cwd(), "public", "assets", "CV_Paulo_Castillo_ES.pdf"));

  return <CvPageContent experiences={experiences} skills={skills} hasPdf={hasPdf} />;
}
