import { NextRequest, NextResponse } from "next/server";
import { api } from "@/api/config";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const response = await api.post("contact", body);
    return NextResponse.json(response.data, { status: response.status });
  } catch (error: unknown) {
    const status = typeof error === "object" && error !== null && "response" in error
      ? (error as { response?: { status?: number } }).response?.status
      : undefined;
    return NextResponse.json(
      { error: "No se pudo enviar el mensaje" },
      { status: status ?? 500 },
    );
  }
}
