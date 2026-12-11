// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Project } from "@/types/general";
import { LocaleProvider } from "~/lib/LocaleProvider";
import HeroProjectsCarousel from "./HeroProjectsCarousel";

const { getPublishedProjects } = vi.hoisted(() => ({
  getPublishedProjects: vi.fn(),
}));
let reducedMotionEnabled = false;

vi.mock("~/services/project", () => ({
  default: () => ({ getPublishedProjects }),
}));

vi.mock("next/image", () => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  default: ({ alt, src }: any) => <img alt={alt} src={src} />,
}));

vi.mock("next/link", () => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  default: ({ href, children, ...props }: any) => (
    <a href={typeof href === "string" ? href : String(href)} {...props}>
      {children}
    </a>
  ),
}));

function makeProject(id: number, title: string): Project {
  return {
    id,
    title,
    description: `${title} description`,
    content: null,
    image_file: `/images/project-${id}.png`,
    project_link: null,
    github_link: null,
    tech_stack: null,
    published: true,
    published_date: "2026-12-01",
    updated_at: "2026-12-01",
  };
}

async function renderCarousel(projects: Project[]) {
  getPublishedProjects.mockResolvedValue(projects);
  const view = render(
    <LocaleProvider>
      <HeroProjectsCarousel />
    </LocaleProvider>,
  );
  await act(async () => {
    await Promise.resolve();
  });
  return view;
}

beforeEach(() => {
  vi.useFakeTimers();
  getPublishedProjects.mockReset();
  reducedMotionEnabled = false;
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: () => ({
      matches: reducedMotionEnabled,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  Object.defineProperty(window, "matchMedia", { configurable: true, value: undefined });
});

describe("HeroProjectsCarousel", () => {
  it("muestra imagen y nombre del proyecto publicado", async () => {
    await renderCarousel([makeProject(1, "Proyecto Uno")]);

    expect(screen.getByRole("img", { name: "Proyecto Uno" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Proyecto Uno" })).toBeTruthy();
  });

  it("avanza automáticamente cada cinco segundos", async () => {
    await renderCarousel([
      makeProject(1, "Proyecto Uno"),
      makeProject(2, "Proyecto Dos"),
    ]);
    const slides = document.querySelectorAll("article[aria-current]");
    expect(slides[0].getAttribute("aria-current")).toBe("true");

    act(() => vi.advanceTimersByTime(5000));

    expect(document.querySelectorAll('article[aria-current="true"]')).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "Proyecto Dos" })).toBeTruthy();
  });

  it("pausa el avance mientras el usuario interactúa con el carrusel", async () => {
    const { container } = await renderCarousel([
      makeProject(1, "Proyecto Uno"),
      makeProject(2, "Proyecto Dos"),
    ]);
    const carousel = container.querySelector("section")!;
    fireEvent.mouseEnter(carousel);

    act(() => vi.advanceTimersByTime(5000));

    expect(document.querySelectorAll('article[aria-current="true"]')).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Siguiente proyecto" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Proyecto Uno" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Siguiente proyecto" }));
    expect(screen.getByRole("heading", { name: "Proyecto Dos" })).toBeTruthy();
  });

  it("desactiva el avance automático con movimiento reducido", async () => {
    reducedMotionEnabled = true;
    await renderCarousel([
      makeProject(1, "Proyecto Uno"),
      makeProject(2, "Proyecto Dos"),
    ]);

    act(() => vi.advanceTimersByTime(5000));

    expect(screen.getByRole("heading", { name: "Proyecto Uno" })).toBeTruthy();
  });

  it("no renderiza el carrusel cuando no hay proyectos con imagen", async () => {
    const projectWithoutImage = { ...makeProject(1, "Sin imagen"), image_file: null };
    const { container } = await renderCarousel([projectWithoutImage]);

    expect(container.querySelector("section")).toBeNull();
  });
});
