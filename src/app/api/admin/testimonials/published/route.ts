import { NextResponse } from 'next/server'
import { api } from "@/api/config"

// Feed público de testimonios (sin auth, igual que posts/published y
// projects/published): solo los publicados, los borradores quedan fuera.
export async function GET() {
  try {
    const response = await api.get("testimonials/published")
    return NextResponse.json(response.data, { status: response.status })
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Error al obtener testimonios publicados' },
      { status: error.response?.status || 500 }
    )
  }
}
