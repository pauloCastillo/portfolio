// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import axios from "axios";
import testimonialService, { type Testimonial } from "~/services/testimonial";
import TestimonialsPage from "./page";

vi.mock("axios");

const mockedAxios = vi.mocked(axios, true);

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

// Store en memoria que hace de backend mockeado: el feed publicado
// (GET /api/admin/testimonials/published) solo devuelve los publicados,
// igual que el endpoint real del backend.
let store: Testimonial[] = [];

const seedStore = () => {
  store = [
    {
      id: 1,
      author_name: "Ana Pérez",
      author_role: "CEO, Acme",
      body: "Excelente trabajo, entregó a tiempo.",
      published: false,
    },
  ];
};

describe("TestimonialsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("confirm", vi.fn(() => true));
    seedStore();

    mockedAxios.get.mockImplementation((url: string) => {
      if (url === "/api/admin/testimonials") {
        return Promise.resolve({ data: store.map((item) => ({ ...item })) });
      }
      if (url === "/api/admin/testimonials/published") {
        return Promise.resolve({
          data: store.filter((item) => item.published).map((item) => ({ ...item })),
        });
      }
      return Promise.reject(new Error(`Unexpected GET ${url}`));
    });

    mockedAxios.post.mockImplementation((url: string, data?: unknown) => {
      const body = data as Partial<Testimonial>;
      const created: Testimonial = {
        id: store.length + 1,
        author_name: body.author_name ?? "",
        author_role: body.author_role ?? null,
        body: body.body ?? "",
        published: body.published ?? false,
      };
      store = [...store, created];
      return Promise.resolve({ data: { ...created } });
    });

    mockedAxios.put.mockImplementation((url: string, data?: unknown) => {
      const body = data as Partial<Testimonial>;
      const id = Number(url.split("/").pop());
      const index = store.findIndex((item) => item.id === id);
      store[index] = { ...store[index], ...body };
      return Promise.resolve({ data: { ...store[index] } });
    });

    mockedAxios.delete.mockImplementation((url: string) => {
      const id = Number(url.split("/").pop());
      store = store.filter((item) => item.id !== id);
      return Promise.resolve({ data: {} });
    });
  });

  it("lista los testimonios con estado borrador/publicado", async () => {
    render(<TestimonialsPage />);

    expect(await screen.findByText("Ana Pérez")).toBeDefined();
    expect(screen.getByText("DRAFT")).toBeDefined();
    expect(screen.getByText("0 PUBLISHED")).toBeDefined();
    expect(screen.getByText("1 DRAFT")).toBeDefined();
  });

  it("publicar incluye el testimonio en el feed publicado y despublicarlo lo excluye", async () => {
    const service = testimonialService();
    render(<TestimonialsPage />);
    await screen.findByText("Ana Pérez");

    // Borrador: fuera del feed público
    expect(await service.getPublishedTestimonials()).toHaveLength(0);

    // Publicar desde la vista admin
    fireEvent.click(screen.getByTitle("Publish Testimonial"));
    expect(await screen.findByText("PUBLISHED")).toBeDefined();
    const publishedFeed = await service.getPublishedTestimonials();
    expect(publishedFeed.map((item) => item.author_name)).toContain("Ana Pérez");
    expect(store[0].published).toBe(true);

    // Despublicar: vuelve a quedar fuera del feed
    fireEvent.click(screen.getByTitle("Unpublish Testimonial"));
    expect(await screen.findByText("DRAFT")).toBeDefined();
    expect(await service.getPublishedTestimonials()).toHaveLength(0);
    expect(store[0].published).toBe(false);
  });

  it("crea un testimonio como borrador que no aparece en el feed", async () => {
    render(<TestimonialsPage />);
    await screen.findByText("Ana Pérez");

    fireEvent.click(screen.getByTitle("New Testimonial"));
    fireEvent.change(screen.getByLabelText("Author name"), {
      target: { value: "Carla Ruiz" },
    });
    fireEvent.change(screen.getByLabelText("Testimonial"), {
      target: { value: "Muy recomendable." },
    });
    fireEvent.click(screen.getByTitle("Save Testimonial"));

    expect(await screen.findByText("Carla Ruiz")).toBeDefined();
    expect(mockedAxios.post).toHaveBeenCalledWith(
      "/api/admin/testimonials",
      expect.objectContaining({ author_name: "Carla Ruiz", body: "Muy recomendable." })
    );
    expect(await testimonialService().getPublishedTestimonials()).toHaveLength(0);
  });

  it("valida los campos requeridos antes de guardar", async () => {
    render(<TestimonialsPage />);
    await screen.findByText("Ana Pérez");

    fireEvent.click(screen.getByTitle("New Testimonial"));
    fireEvent.click(screen.getByTitle("Save Testimonial"));

    expect(
      await screen.findByText("Author name and testimonial text are required.")
    ).toBeDefined();
    expect(mockedAxios.post).not.toHaveBeenCalled();
  });

  it("edita un testimonio existente", async () => {
    render(<TestimonialsPage />);
    await screen.findByText("Ana Pérez");

    fireEvent.click(screen.getByTitle("Edit Testimonial"));
    expect(await screen.findByText("EDIT TESTIMONIAL")).toBeDefined();
    expect(
      (screen.getByLabelText("Author name") as HTMLInputElement).value
    ).toBe("Ana Pérez");

    fireEvent.change(screen.getByLabelText("Testimonial"), {
      target: { value: "Texto corregido." },
    });
    fireEvent.click(screen.getByTitle("Save Testimonial"));

    expect(await screen.findByText(/Texto corregido\./)).toBeDefined();
    expect(mockedAxios.put).toHaveBeenCalledWith(
      "/api/admin/testimonials/1",
      expect.objectContaining({ body: "Texto corregido." })
    );
  });

  it("borra un testimonio tras confirmar", async () => {
    render(<TestimonialsPage />);
    await screen.findByText("Ana Pérez");

    fireEvent.click(screen.getByTitle("Delete Testimonial"));

    expect(window.confirm).toHaveBeenCalledWith("Delete this testimonial?");
    expect(mockedAxios.delete).toHaveBeenCalledWith("/api/admin/testimonials/1");
    expect(await screen.findByText("No testimonials yet.")).toBeDefined();
  });
});
