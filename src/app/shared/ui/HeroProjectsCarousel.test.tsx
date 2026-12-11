// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Project } from "@/types/general";
import { LocaleProvider } from "~/lib/LocaleProvider";
import HeroProjectsCarousel from "./HeroProjectsCarousel";

const { getPublishedProjects } = vi.hoisted(() => ({
  getPublishedProjects: vi.fn(),
}));

vi.mock("~/services/project", () => ({
  default: () => ({ getPublishedProjects }),
}));

vi.mock("next/image", () => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  default: ({ alt, src }: any) => <img alt={alt} src={src} />,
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

afterEach(() => {
  cleanup();
  getPublishedProjects.mockReset();
});

describe("HeroProjectsCarousel", () => {
  it("muestra la imagen y el nombre del proyecto en el primer frame de la tira", async () => {
    const { container } = await renderCarousel([makeProject(1, "Proyecto Uno")]);

    const frame = container.querySelector(".hero-film-frame");
    expect(frame).not.toBeNull();
    expect(frame!.getAttribute("aria-label")).toBe(
      "Abrir detalles del proyecto: Proyecto Uno",
    );
    expect(frame!.querySelector("img")!.getAttribute("alt")).toBe("Proyecto Uno");
    expect(frame!.textContent).toContain("Proyecto Uno");
  });

  it("expone la región accesible del carrusel", async () => {
    await renderCarousel([makeProject(1, "Proyecto Uno")]);

    expect(
      screen.getByRole("region", { name: "Proyectos destacados en película" }),
    ).toBeTruthy();
  });

  it("oculta del árbol de accesibilidad las copias duplicadas del marquee", async () => {
    const { container } = await renderCarousel([makeProject(1, "Proyecto Uno")]);

    const frames = container.querySelectorAll(".hero-filmstrip .hero-film-frame");
    expect(frames.length).toBeGreaterThan(1);
    expect(frames[0].getAttribute("aria-hidden")).toBe("false");
    expect(frames[0].getAttribute("tabindex")).toBe("0");

    const hidden = Array.from(frames).filter(
      (frame) => frame.getAttribute("aria-hidden") === "true",
    );
    expect(hidden.length).toBeGreaterThan(0);
    expect(hidden[0].getAttribute("tabindex")).toBe("-1");
  });

  it("abre el diálogo de detalles al pulsar un frame", async () => {
    const { container } = await renderCarousel([makeProject(1, "Proyecto Uno")]);

    fireEvent.click(container.querySelector(".hero-film-frame")!);

    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: "Proyecto Uno" }),
    ).toBeTruthy();
    expect(screen.getByText(/Cliente:\s*Proyecto independiente/)).toBeTruthy();
    expect(screen.getByText(/Año:\s*2026/)).toBeTruthy();
    expect(screen.getByText(/Categoría:\s*Digital/)).toBeTruthy();
    expect(screen.getByText("Proyecto Uno description")).toBeTruthy();
  });

  it("cierra el diálogo con Escape", async () => {
    const { container } = await renderCarousel([makeProject(1, "Proyecto Uno")]);

    fireEvent.click(container.querySelector(".hero-film-frame")!);
    expect(screen.getByRole("dialog")).toBeTruthy();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("pausa el marquee mientras el usuario interactúa con el carrusel", async () => {
    const { container } = await renderCarousel([makeProject(1, "Proyecto Uno")]);
    const carousel = container.querySelector("section")!;

    fireEvent.mouseEnter(carousel);
    expect(carousel.querySelectorAll(".hero-filmstrip--paused").length).toBeGreaterThan(0);

    fireEvent.mouseLeave(carousel);
    expect(carousel.querySelectorAll(".hero-filmstrip--paused").length).toBe(0);
  });

  it("no renderiza el carrusel cuando no hay proyectos con imagen", async () => {
    const projectWithoutImage = { ...makeProject(1, "Sin imagen"), image_file: null };
    const { container } = await renderCarousel([projectWithoutImage]);

    expect(container.querySelector("section")).toBeNull();
  });
});
