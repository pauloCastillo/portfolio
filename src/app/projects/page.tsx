import type { Metadata } from "next";
import ProjectsPageContent from "./ProjectsPageContent";
import { getPublishedProjects } from "~/lib/public-content";

export const metadata: Metadata = {
  title: "Proyectos | Kastify",
  description: "Proyectos de desarrollo de software de Paulo Castillo.",
};

export default async function ProjectsPage() {
  const projects = await getPublishedProjects();
  return <ProjectsPageContent projects={projects} />;
}
