// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { LocaleProvider } from "~/lib/LocaleProvider";
import ServicesPageContent from "./ServicesPageContent";

vi.mock("@/shared/ui/ScrollReveal", () => ({
  ScrollReveal: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  ScaleIn: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  StaggerContainer: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  StaggerItem: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

afterEach(cleanup);

describe("ServicesPageContent", () => {
  it("presenta servicios sin tarifas públicas", () => {
    const { container } = render(<LocaleProvider><ServicesPageContent /></LocaleProvider>);
    expect(screen.getByRole("heading", { name: /desarrollo a medida/i })).toBeTruthy();
    expect(screen.getByText("Interfaz adaptable y accesible")).toBeTruthy();
    expect(container.textContent).not.toMatch(/[€$]\s?\d|\d\s?(€|USD|EUR|por hora)/i);
  });

  it("preselecciona el servicio elegido en el formulario", () => {
    render(<LocaleProvider><ServicesPageContent /></LocaleProvider>);
    fireEvent.click(screen.getAllByRole("button", { name: "Presupuesto a medida" })[0]);
    expect((screen.getByLabelText("Tipo de servicio") as HTMLSelectElement).value).toBe("Aplicaciones web");
  });
});
