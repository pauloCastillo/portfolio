// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { LocaleProvider } from "~/lib/LocaleProvider";
import ContactSection from "./ContactSection";

const { post } = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock("axios", () => ({
  default: {
    post,
    isAxiosError: (error: unknown) => Boolean((error as { isAxiosError?: boolean })?.isAxiosError),
  },
}));

vi.mock("@/shared/ui/ScrollReveal", () => ({
  ScrollReveal: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  ScaleIn: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  StaggerContainer: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  StaggerItem: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function renderContact(defaultServiceType?: string | null) {
  return render(<LocaleProvider><ContactSection defaultServiceType={defaultServiceType} /></LocaleProvider>);
}

function fillRequiredFields() {
  fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Ada Lovelace" } });
  fireEvent.change(screen.getByLabelText("Correo electrónico"), { target: { value: "ada@example.com" } });
  fireEvent.change(screen.getByLabelText("¿En qué te puedo ayudar?"), { target: { value: "Necesito una aplicación web." } });
}

describe("ContactSection", () => {
  it("envía el mensaje y confirma el resultado", async () => {
    post.mockResolvedValueOnce({ status: 201 });
    renderContact();
    fillRequiredFields();
    fireEvent.submit(screen.getByRole("form", { name: "¿Tienes un proyecto en mente?" }));

    await waitFor(() => expect(post).toHaveBeenCalledWith("/api/contact", expect.objectContaining({
      name: "Ada Lovelace",
      email: "ada@example.com",
      body: "Necesito una aplicación web.",
    })));
    expect((await screen.findByRole("status")).textContent).toContain("Mensaje enviado");
  });

  it("muestra un aviso específico cuando el backend limita los envíos", async () => {
    post.mockRejectedValueOnce({ isAxiosError: true, response: { status: 429 } });
    renderContact();
    fillRequiredFields();
    fireEvent.submit(screen.getByRole("form", { name: "¿Tienes un proyecto en mente?" }));

    expect((await screen.findByRole("status")).textContent).toContain("Espera un momento");
  });

  it("muestra un error recuperable si la red no responde", async () => {
    post.mockRejectedValueOnce(new Error("Network unavailable"));
    renderContact();
    fillRequiredFields();
    fireEvent.submit(screen.getByRole("form", { name: "¿Tienes un proyecto en mente?" }));

    expect((await screen.findByRole("status")).textContent).toContain("No se pudo enviar");
  });

  it("conserva el servicio preseleccionado y oculta el honeypot", () => {
    renderContact("Aplicaciones web");
    expect((screen.getByLabelText("Tipo de servicio") as HTMLSelectElement).value).toBe("Aplicaciones web");
    expect((screen.getByLabelText("Nombre") as HTMLInputElement).required).toBe(true);
    expect((screen.getByLabelText("Correo electrónico") as HTMLInputElement).required).toBe(true);
    expect((screen.getByLabelText("¿En qué te puedo ayudar?") as HTMLTextAreaElement).required).toBe(true);
    const honeypot = document.querySelector<HTMLInputElement>('input[name="website"]');
    expect(honeypot).not.toBeNull();
    expect(honeypot?.closest("label")?.classList.contains("absolute")).toBe(true);
    expect(honeypot?.closest("label")?.classList.contains("-left-[10000px]")).toBe(true);
  });
});
