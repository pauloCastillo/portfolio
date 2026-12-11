import { afterEach, describe, expect, it, vi } from "vitest";
import { getPublicExperiences, getPublicMediaUrl } from "./public-content";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("contenido público server-side", () => {
  it("filtra borradores y ordena la trayectoria más reciente primero", async () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_URL", "https://api.example.test/api/v1/");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        { id: 1, published: true, start_date: "2020-01-01T00:00:00Z" },
        { id: 2, published: false, start_date: "2025-01-01T00:00:00Z" },
        { id: 3, published: true, start_date: "2023-01-01T00:00:00Z" },
      ],
    }));

    const experiences = await getPublicExperiences();

    expect(experiences.map((experience) => experience.id)).toEqual([3, 1]);
    expect(fetch).toHaveBeenCalledWith("https://api.example.test/api/v1/experiences/", { cache: "no-store" });
  });

  it("resuelve las imágenes de la API en el origen del servidor", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_URL", "https://api.example.test/api/v1/");
    expect(getPublicMediaUrl("/public/media/project.png")).toBe("https://api.example.test/public/media/project.png");
  });
});
