import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { api } from "@/api/config";

export async function POST(request: NextRequest) {
  try {
    const { token, new_password } = await request.json();
    if (typeof token !== "string" || !token || typeof new_password !== "string") {
      return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
    }
    const response = await api.post("auth/reset-password", { token, new_password });
    return NextResponse.json(response.data, { status: response.status });
  } catch (error: unknown) {
    const response = error && typeof error === "object" && "response" in error
      ? (error as { response?: { status?: number } }).response
      : undefined;
    return NextResponse.json(
      { error: response?.status === 400 ? "El enlace es inválido o ha vencido" : "No se pudo restablecer la contraseña" },
      { status: response?.status || 500 },
    );
  }
}
