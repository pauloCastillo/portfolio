// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";

const mockGetAllMessages = vi.fn();
const mockDeleteMessage = vi.fn();

vi.mock("~/services/message", () => ({
  default: () => ({
    getAllMessages: mockGetAllMessages,
    deleteMessage: mockDeleteMessage,
  }),
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

import MessagesPage from "./page";

const fakeMessages = [
  {
    id: 1,
    name: "Ana Pérez",
    email: "ana@example.com",
    service_type: "Web development",
    body: "Quiero un presupuesto para una landing.",
    is_read: false,
    created_at: "2026-06-15T10:30:00",
  },
  {
    id: 2,
    name: "Luis Gómez",
    email: "luis@example.com",
    service_type: null,
    body: "Gracias por el trabajo entregado.",
    is_read: true,
    created_at: "2026-06-10T09:00:00",
  },
];

const expectedListDate = new Date("2026-06-15T10:30:00").toLocaleDateString("es-BO", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

describe("MessagesPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("confirm", vi.fn(() => true));
  });

  it("muestra estado de carga", () => {
    mockGetAllMessages.mockReturnValue(new Promise(() => {}));
    render(<MessagesPage />);
    expect(screen.getByText("Loading messages...")).toBeDefined();
  });

  it("muestra estado vacio cuando no hay mensajes", async () => {
    mockGetAllMessages.mockResolvedValue([]);
    render(<MessagesPage />);
    expect(await screen.findByText("No messages yet.")).toBeDefined();
  });

  it("lista los mensajes con fecha y estado de lectura", async () => {
    mockGetAllMessages.mockResolvedValue(fakeMessages);
    render(<MessagesPage />);

    expect(await screen.findByText("Ana Pérez")).toBeDefined();
    expect(screen.getByText("Luis Gómez")).toBeDefined();
    expect(screen.getByText("UNREAD")).toBeDefined();
    expect(screen.getByText("READ")).toBeDefined();
    expect(screen.getByText(expectedListDate)).toBeDefined();
    expect(screen.getByText("2 MESSAGES")).toBeDefined();
    expect(screen.getByText("1 UNREAD")).toBeDefined();
  });

  it("muestra el detalle del mensaje al desplegarlo", async () => {
    mockGetAllMessages.mockResolvedValue(fakeMessages);
    render(<MessagesPage />);
    await screen.findByText("Ana Pérez");

    fireEvent.click(screen.getAllByTitle("Show Detail")[0]);

    const emailLink = screen.getByRole("link", { name: "ana@example.com" });
    expect(emailLink.getAttribute("href")).toBe("mailto:ana@example.com");
    expect(screen.getByText("Message detail")).toBeDefined();
    expect(
      screen.getByText("Quiero un presupuesto para una landing.")
    ).toBeDefined();
    expect(screen.getByText("Web development")).toBeDefined();
  });

  it("borra un mensaje tras confirmar", async () => {
    mockGetAllMessages.mockResolvedValue(fakeMessages);
    mockDeleteMessage.mockResolvedValue(undefined);
    render(<MessagesPage />);
    await screen.findByText("Ana Pérez");

    fireEvent.click(screen.getAllByTitle("Delete Message")[0]);

    expect(window.confirm).toHaveBeenCalledWith("Delete this message?");
    expect(mockDeleteMessage).toHaveBeenCalledWith(1);
    await waitFor(() => expect(screen.queryByText("Ana Pérez")).toBeNull());
    expect(screen.getByText("Luis Gómez")).toBeDefined();
  });
});
