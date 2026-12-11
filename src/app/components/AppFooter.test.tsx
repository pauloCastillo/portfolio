// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { LocaleProvider } from "~/lib/LocaleProvider";
import AppFooter from "./AppFooter";

const { mockPathname } = vi.hoisted(() => ({ mockPathname: { value: "/" } }));

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname.value,
}));

afterEach(() => {
  cleanup();
});

function renderFooter() {
  return render(
    <LocaleProvider>
      <AppFooter />
    </LocaleProvider>
  );
}

describe("AppFooter", () => {
  it("muestra la marca Kastify y los enlaces sociales reales, sin placeholders", () => {
    mockPathname.value = "/";
    const { container } = renderFooter();

    expect(container.textContent).toContain("Kastify");

    const githubLink = screen.getByText("GitHub").closest("a");
    expect(githubLink?.getAttribute("href")).toBe(
      "https://github.com/pauloCastillo"
    );
    expect(githubLink?.getAttribute("target")).toBe("_blank");

    const linkedinLink = screen.getByText("LinkedIn").closest("a");
    expect(linkedinLink?.getAttribute("href")).toBe(
      "https://www.linkedin.com/in/paulocastillomonroy"
    );
    expect(linkedinLink?.getAttribute("target")).toBe("_blank");

    // Sin avisos de "próximamente" ni de la marca antigua.
    expect(container.textContent).not.toContain("próximamente");
    expect(container.textContent).not.toContain("coming soon");
    expect(container.textContent).not.toContain("Kastidev");
  });

  it("no se renderiza en rutas de admin", () => {
    mockPathname.value = "/admin/projects";
    const { container } = renderFooter();

    expect(container.textContent).toBe("");
  });
});
