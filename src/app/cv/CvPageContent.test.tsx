// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { LocaleProvider } from "~/lib/LocaleProvider";
import CvPageContent from "./CvPageContent";
import type { Experience } from "@/types/general";

afterEach(cleanup);

const experience: Experience = {
  id: 1,
  company: "Kastify",
  role: "Desarrollador",
  description: "Construcción de productos digitales.",
  start_date: "2024-02-01T00:00:00Z",
  end_date: null,
  url: null,
  user_id: "user-1",
  published: true,
  updated_at: "2024-02-01T00:00:00Z",
};

describe("CvPageContent", () => {
  it("oculta experiencia vacía y el botón de descarga si no existe el PDF", () => {
    render(<LocaleProvider><CvPageContent experiences={[]} skills={[]} hasPdf={false} /></LocaleProvider>);
    expect(screen.queryByRole("heading", { name: "Trayectoria" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Descargar CV" })).toBeNull();
    expect(screen.getByText("TypeScript")).toBeTruthy();
    expect(screen.getByRole("link", { name: "GitHub" }).getAttribute("href")).toBe("https://github.com/pauloCastillo");
  });

  it("muestra experiencia y la descarga cuando hay datos y PDF", () => {
    render(<LocaleProvider><CvPageContent experiences={[experience]} skills={[{ id: 3, name: "Python", level: 90, updated_at: "2024-02-01T00:00:00Z" }]} hasPdf /></LocaleProvider>);
    expect(screen.getByText("Desarrollador")).toBeTruthy();
    expect(screen.getByText("Python")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Descargar CV" }).getAttribute("href")).toBe("/assets/cv.pdf");
  });
});
