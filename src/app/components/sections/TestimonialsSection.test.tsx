// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, beforeAll, afterEach } from "vitest";
import { render, screen, cleanup, waitFor } from "@testing-library/react";
import { LocaleProvider } from "~/lib/LocaleProvider";
import type { Testimonial } from "~/services/testimonial";
import TestimonialsSection from "./TestimonialsSection";

const { mockGetPublishedTestimonials } = vi.hoisted(() => ({
  mockGetPublishedTestimonials: vi.fn(),
}));

vi.mock("~/services/testimonial", () => ({
  default: () => ({
    getPublishedTestimonials: mockGetPublishedTestimonials,
  }),
}));

const publishedTestimonial: Testimonial = {
  id: 1,
  author_name: "Ana Pérez",
  author_role: "CEO, Acme",
  body: "Entregó a tiempo y con calidad.",
  published: true,
};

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
  mockGetPublishedTestimonials.mockReset();
});

afterEach(() => {
  cleanup();
});

function renderTestimonials() {
  return render(
    <LocaleProvider>
      <TestimonialsSection />
    </LocaleProvider>
  );
}

describe("TestimonialsSection · render condicional", () => {
  it("lista vacía → la sección es null, sin placeholders", async () => {
    mockGetPublishedTestimonials.mockResolvedValue([]);

    const { container } = renderTestimonials();

    await waitFor(() =>
      expect(mockGetPublishedTestimonials).toHaveBeenCalledTimes(1)
    );
    expect(container.textContent).toBe("");
    expect(screen.queryByText(/próximamente/i)).toBeNull();
    expect(screen.queryByText(/coming soon/i)).toBeNull();
  });

  it("con datos → la sección renderiza el testimonio publicado", async () => {
    mockGetPublishedTestimonials.mockResolvedValue([publishedTestimonial]);

    renderTestimonials();

    expect(await screen.findByText("Ana Pérez")).toBeTruthy();
    expect(screen.getByText("CEO, Acme")).toBeTruthy();
    expect(
      screen.getByText(/Entregó a tiempo y con calidad/)
    ).toBeTruthy();
    expect(screen.getByText("Lo que dicen de mí")).toBeTruthy();
  });

  it("feed caído → la sección queda oculta (sin error visible)", async () => {
    mockGetPublishedTestimonials.mockRejectedValue(new Error("network down"));

    const { container } = renderTestimonials();

    await waitFor(() =>
      expect(mockGetPublishedTestimonials).toHaveBeenCalledTimes(1)
    );
    expect(container.textContent).toBe("");
  });
});
