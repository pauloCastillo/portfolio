import { NextRequest, NextResponse } from 'next/server'
import { api } from "@/api/config"
import { getAuthorizationHeaders } from '~/utils/helpers';

// Borrado manual de un mensaje desde el panel admin (retención: sin purga automática).
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authHeaders = await getAuthorizationHeaders();
    if (!authHeaders.Authorization?.split(' ')[1]) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
    }

    const { id } = await params
    await api.delete(`messages/${id}`, { headers: authHeaders })

    return NextResponse.json({}, { status: 204 })
  } catch (error: any) {
    return NextResponse.json(
      { error: 'Error al eliminar mensaje' },
      { status: error.response?.status || 500 }
    )
  }
}
