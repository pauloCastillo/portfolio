import { describe, expect, it } from "vitest";
import { resolvePublicSiteUrl } from "./public-site-url";

describe("resolvePublicSiteUrl", () => {
  it("prioriza la URL pública explícita", () => {
    expect(resolvePublicSiteUrl({
      NEXT_PUBLIC_SITE_URL: "https://kastify.example/path/",
      NEXT_PUBLIC_BASE_URL: "https://api.example/api/v1/",
      VERCEL_PROJECT_PRODUCTION_URL: "kastify.vercel.app",
    })).toBe("https://kastify.example");
  });

  it("no usa como host público la URL base del API y prefiere producción en Vercel", () => {
    expect(resolvePublicSiteUrl({
      NEXT_PUBLIC_BASE_URL: "http://localhost:8000/api/v1/",
      VERCEL_PROJECT_PRODUCTION_URL: "kastify.vercel.app",
      VERCEL_URL: "kastify-pr-42.vercel.app",
    })).toBe("https://kastify.vercel.app");
  });

  it("admite NEXT_PUBLIC_BASE_URL sin path de API", () => {
    expect(resolvePublicSiteUrl({
      NEXT_PUBLIC_BASE_URL: "https://kastify.example/",
      VERCEL_PROJECT_PRODUCTION_URL: "kastify.vercel.app",
    })).toBe("https://kastify.example");
  });

  it("usa la URL del deployment antes del fallback local", () => {
    expect(resolvePublicSiteUrl({ VERCEL_URL: "kastify-preview.vercel.app" })).toBe(
      "https://kastify-preview.vercel.app",
    );
  });

  it("usa localhost:3000 cuando no hay URLs configuradas", () => {
    expect(resolvePublicSiteUrl({})).toBe("http://localhost:3000");
  });
});
