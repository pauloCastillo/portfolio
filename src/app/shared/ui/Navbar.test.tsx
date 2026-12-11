// @vitest-environment jsdom
import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { LocaleProvider } from "~/lib/LocaleProvider";
import NavbarLayout from "./Navbar";

const { mockPathname } = vi.hoisted(() => ({ mockPathname: { value: "/" } }));

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname.value,
}));

vi.mock("next/link", () => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  default: ({ href, children, ...props }: any) => (
    <a href={typeof href === "string" ? href : String(href)} {...props}>
      {children}
    </a>
  ),
}));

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
  try {
    window.localStorage.clear();
  } catch {
    // jsdom sin storage: ignorar
  }
});

afterEach(() => {
  cleanup();
});

function renderNavbar() {
  return render(
    <LocaleProvider>
      <NavbarLayout />
    </LocaleProvider>
  );
}

/** Enlace (href) o botón (anchor in-page) asociado a una etiqueta de nav. */
function navEntry(label: string) {
  return screen.getByText(label);
}

describe("Navbar completa en todas las rutas públicas", () => {
  it("en / muestra los cinco enlaces, el CTA como anchor y el logo a home", () => {
    mockPathname.value = "/";
    const { container } = renderNavbar();

    expect(navEntry("Inicio")).toBeTruthy();
    expect(navEntry("Servicios")).toBeTruthy();
    expect(navEntry("Proyectos")).toBeTruthy();
    expect(navEntry("CV")).toBeTruthy();
    expect(navEntry("Blog")).toBeTruthy();

    const logo = container.querySelector('a[href="/"]');
    expect(logo?.textContent).toContain("Kasti");

    const cta = screen.getByText("Hablemos →");
    expect(cta.closest("a")?.getAttribute("href")).toBe("#contacto");

    // En home, las secciones son anchors in-page (sin navegación completa)…
    expect(navEntry("Servicios").closest("button")).not.toBeNull();
    expect(navEntry("Servicios").closest("a")).toBeNull();
    expect(navEntry("Proyectos").closest("button")).not.toBeNull();
    // …y las páginas siguen siendo rutas.
    expect(navEntry("Blog").closest("a")?.getAttribute("href")).toBe("/blog");
    expect(navEntry("CV").closest("a")?.getAttribute("href")).toBe("/cv");
  });

  it("en /cv muestra los cinco enlaces como rutas y el CTA a /#contacto", () => {
    mockPathname.value = "/cv";
    renderNavbar();

    expect(navEntry("Inicio").closest("a")?.getAttribute("href")).toBe("/");
    expect(navEntry("Servicios").closest("a")?.getAttribute("href")).toBe(
      "/servicios"
    );
    expect(navEntry("Proyectos").closest("a")?.getAttribute("href")).toBe(
      "/projects"
    );
    expect(navEntry("CV").closest("a")?.getAttribute("href")).toBe("/cv");
    expect(navEntry("Blog").closest("a")?.getAttribute("href")).toBe("/blog");

    // Fuera de home no hay anchors: nada de botones con scrollIntoView.
    expect(navEntry("Servicios").closest("button")).toBeNull();
    expect(navEntry("Proyectos").closest("button")).toBeNull();

    const cta = screen.getByText("Hablemos →");
    expect(cta.closest("a")?.getAttribute("href")).toBe("/#contacto");
  });

  it("en /blog mantiene la navegación completa (sin la variante minimalista)", () => {
    mockPathname.value = "/blog";
    renderNavbar();

    expect(navEntry("Inicio").closest("a")?.getAttribute("href")).toBe("/");
    expect(navEntry("Servicios").closest("a")?.getAttribute("href")).toBe(
      "/servicios"
    );
    expect(navEntry("Proyectos").closest("a")?.getAttribute("href")).toBe(
      "/projects"
    );
    expect(navEntry("CV").closest("a")?.getAttribute("href")).toBe("/cv");
    expect(navEntry("Blog").closest("a")?.getAttribute("href")).toBe("/blog");

    // Entradas antiguas de la navbar minimalista ya no existen.
    expect(screen.queryByText("Stack")).toBeNull();
    expect(screen.queryByText("Sobre mí")).toBeNull();
    expect(screen.queryByText("Contacto")).toBeNull();

    const cta = screen.getByText("Hablemos →");
    expect(cta.closest("a")?.getAttribute("href")).toBe("/#contacto");
  });

  it("en /blog/[slug] también muestra la navegación completa", () => {
    mockPathname.value = "/blog/mi-post";
    renderNavbar();

    expect(navEntry("Servicios").closest("a")?.getAttribute("href")).toBe(
      "/servicios"
    );
    expect(navEntry("CV").closest("a")?.getAttribute("href")).toBe("/cv");

    const cta = screen.getByText("Hablemos →");
    expect(cta.closest("a")?.getAttribute("href")).toBe("/#contacto");
  });
});
