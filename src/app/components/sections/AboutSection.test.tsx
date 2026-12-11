// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, beforeAll, afterEach } from "vitest";
import { render, screen, cleanup, waitFor } from "@testing-library/react";
import { LocaleProvider } from "~/lib/LocaleProvider";
import type { Project } from "@/types/general";
import AboutSection from "./AboutSection";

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

function buildProject(id: number): Project {
  return {
    id,
    title: `Proyecto ${id}`,
    description: "Descripción",
    content: null,
    image_file: null,
    project_link: null,
    github_link: null,
    tech_stack: null,
    published: true,
    published_date: "2026-09-01",
    updated_at: "2026-09-01",
    metrics: null,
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

function renderAbout() {
  return render(
    <LocaleProvider>
      <AboutSection />
    </LocaleProvider>
  );
}

describe("AboutSection · cifras derivadas de datos reales", () => {
  it("feed de 1 proyecto → sin cifras fijas (6+/10+) y conteo real", async () => {
    mockGetPublishedProjects.mockResolvedValue([buildProject(1)]);

    renderAbout();

    expect(await screen.findByText("1")).toBeTruthy();
    expect(screen.getByText("proyectos")).toBeTruthy();
    expect(screen.queryByText("6+")).toBeNull();
    expect(screen.queryByText("10+")).toBeNull();
  });

  it("feed vacío → no se muestra ningún conteo", async () => {
    mockGetPublishedProjects.mockResolvedValue([]);

    renderAbout();

    await waitFor(() =>
      expect(mockGetPublishedProjects).toHaveBeenCalledTimes(1)
    );
    expect(screen.queryByText("proyectos")).toBeNull();
    expect(screen.queryByText("6+")).toBeNull();
    expect(screen.queryByText("10+")).toBeNull();
  });

  it("feed caído → se omiten las cifras en lugar de inventarlas", async () => {
    mockGetPublishedProjects.mockRejectedValue(new Error("network down"));

    renderAbout();

    await waitFor(() =>
      expect(mockGetPublishedProjects).toHaveBeenCalledTimes(1)
    );
    expect(screen.queryByText("proyectos")).toBeNull();
    expect(screen.queryByText("6+")).toBeNull();
    expect(screen.queryByText("10+")).toBeNull();
  });
});
