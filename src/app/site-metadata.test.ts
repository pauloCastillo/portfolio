import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import sitemap from "./sitemap";
import robots from "./robots";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
  vi.stubEnv("NEXT_PUBLIC_BASE_URL", "http://localhost:8000/api/v1/");
  vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
  vi.stubEnv("VERCEL_URL", "");
});

afterEach(() => vi.unstubAllEnvs());

describe("rutas de metadatos públicas", () => {
  it("genera URLs absolutas locales sin fragmentos", () => {
    const urls = sitemap().map((entry) => entry.url);

    expect(urls).toContain("http://localhost:3000/");
    expect(urls).toContain("http://localhost:3000/servicios");
    expect(urls).toContain("http://localhost:3000/cv");
    expect(urls).toContain("http://localhost:3000/projects");
    expect(urls.every((url) => url.startsWith("http://localhost:3000/"))).toBe(true);
    expect(urls.some((url) => url.includes("#"))).toBe(false);
    expect(robots().sitemap).toBe("http://localhost:3000/sitemap.xml");
  });

  it("usa el dominio de producción Vercel aunque el base URL apunte al API", () => {
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "kastify.vercel.app");

    expect(sitemap()[0].url).toBe("https://kastify.vercel.app/");
    expect(robots().sitemap).toBe("https://kastify.vercel.app/sitemap.xml");
  });
});
