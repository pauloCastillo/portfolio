// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { LocaleProvider } from "~/lib/LocaleProvider";
import ProjectsPageContent from "./ProjectsPageContent";
import type { Project } from "@/types/general";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => <a href={href} {...props}>{children}</a>,
}));

afterEach(cleanup);

const project: Project = {
  id: 1,
  title: "SuperMoxie",
  description: "Una plataforma de gestión de tareas.",
  content: null,
  image_file: null,
  project_link: "https://example.com",
  github_link: "https://github.com/example/project",
  tech_stack: "Next.js, FastAPI",
  published: true,
  published_date: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

describe("ProjectsPageContent", () => {
  it("mantiene equilibrado el índice con un solo proyecto", () => {
    render(<LocaleProvider><ProjectsPageContent projects={[project]} /></LocaleProvider>);
    expect(screen.getByRole("heading", { name: "SuperMoxie" })).toBeTruthy();
    expect(screen.getByText("Más proyectos se sumarán aquí.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Ver código" }).getAttribute("href")).toBe(project.github_link);
  });

  it("no crea tarjetas ni avisos cuando no hay proyectos", () => {
    render(<LocaleProvider><ProjectsPageContent projects={[]} /></LocaleProvider>);
    expect(screen.queryByRole("article")).toBeNull();
    expect(screen.queryByText("Más proyectos se sumarán aquí.")).toBeNull();
  });
});
