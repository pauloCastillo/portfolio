import { NextResponse } from 'next/server'
import { api } from "@/api/config"
import { getAuthorizationHeaders } from '~/utils/helpers';

// Listado admin de mensajes recibidos: solo con sesión (401 sin credenciales).
export async function GET() {
  try {
    const authHeaders = await getAuthorizationHeaders();
    if (!authHeaders.Authorization?.split(' ')[1]) {
      return NextResponse.json(
        { error: 'No autorizado' },
        { status: 401 }
      )
    }

    const response = await api.get("messages/", {
      headers: authHeaders
    })

    return NextResponse.json(response.data, { status: response.status })
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Error al obtener los mensajes' },
      { status: 500 }
    )
  }
}
