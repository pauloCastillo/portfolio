// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, beforeAll, afterEach } from "vitest";
import { render, screen, cleanup, waitFor } from "@testing-library/react";
import { LocaleProvider } from "~/lib/LocaleProvider";
import type { Project } from "@/types/general";
import ProjectsSection from "./ProjectsSection";

const { mockGetPublishedProjects } = vi.hoisted(() => ({
  mockGetPublishedProjects: vi.fn(),
}));

vi.mock("~/services/project", () => ({
  default: () => ({
    getPublishedProjects: mockGetPublishedProjects,
  }),
}));

vi.mock("next/image", () => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  default: ({ src, alt }: any) => <img src={src} alt={alt} />,
}));

vi.mock("next/link", () => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  default: ({ href, children, ...props }: any) => (
    <a href={typeof href === "string" ? href : String(href)} {...props}>
      {children}
    </a>
  ),
}));

function buildProject(overrides: Partial<Project>): Project {
  return {
    id: 1,
    title: "Proyecto Uno",
    description: "Descripción del proyecto",
    content: null,
    image_file: null,
    project_link: null,
    github_link: null,
    tech_stack: null,
    published: true,
    published_date: "2026-09-01",
    updated_at: "2026-09-01",
    ...overrides,
  };
}

beforeAll(() => {
  if (typeof globalThis.IntersectionObserver === "undefined") {
    globalThis.IntersectionObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;
  }
});

beforeEach(() => {
  mockGetPublishedProjects.mockReset();
});

afterEach(() => {
  cleanup();
});

function renderProjects() {
  return render(
    <LocaleProvider>
      <ProjectsSection />
    </LocaleProvider>
  );
}

describe("ProjectsSection · render condicional", () => {
  it("lista vacía → la sección 'más proyectos' es null, sin placeholders", async () => {
    mockGetPublishedProjects.mockResolvedValue([]);

    const { container } = renderProjects();

    await waitFor(() =>
      expect(mockGetPublishedProjects).toHaveBeenCalledTimes(1)
    );
    await waitFor(() => expect(container.textContent).toBe(""));
    expect(screen.queryByText(/próximamente/i)).toBeNull();
    expect(screen.queryByRole("link", { name: /más proyectos/i })).toBeNull();
  });

  it("con datos → renderiza la lista y el enlace 'más proyectos'", async () => {
    mockGetPublishedProjects.mockResolvedValue([
      buildProject({}),
      buildProject({ id: 2, title: "Proyecto Dos" }),
    ]);

    renderProjects();

    expect(await screen.findByText("Proyecto Uno")).toBeTruthy();
    expect(screen.getByText("Proyecto Dos")).toBeTruthy();
    const moreProjectsLink = screen.getByRole("link", {
      name: /más proyectos/i,
    });
    expect(moreProjectsLink.getAttribute("href")).toBe("/projects");
  });

  it("proyecto con métricas → las renderiza; sin métricas → no aparecen", async () => {
    mockGetPublishedProjects.mockResolvedValue([
      buildProject({ metrics: { visits: 340 } }),
      buildProject({ id: 2, title: "Sin Métricas", metrics: null }),
    ]);

    renderProjects();

    expect(await screen.findByText("visits: 340")).toBeTruthy();
    expect(screen.getAllByText("métricas")).toHaveLength(1);
    expect(screen.getByText("Sin Métricas")).toBeTruthy();
  });
});
