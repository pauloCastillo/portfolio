"""Endpoint público de contacto (spec contact-messaging, task 3.1).

Anti-spam sin dependencias nuevas (design.md D3):

- **Honeypot** `website`: si llega con valor, se responde éxito 201 sin
  persistir nada (para no delatar al bot).
- **Rate-limit deslizante en memoria por IP**: 3 mensajes / 10 min por
  defecto — la Open Question "límite de rate y ventana" queda resuelta con
  este valor razonable (ajustable cambiando las constantes, sin tocar
  specs). Se implementa con un dict propio en este módulo en lugar de
  `slowapi`/Redis: la ventana se resetea al reiniciar el proceso y no
  escala a múltiples instancias, aceptado en design.md para el tráfico
  actual de este portfolio (el honeypot cubre el caso bot).

Los mensajes son datos personales: solo son legibles desde
`GET /api/v1/messages` con sesión de administrador; la retención es el
borrado manual desde el panel admin.
"""

import time
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from core.database import get_db
from core.dependencies import get_message_service
from db.schemas.message_dto import MessageCreate
from services.message_service import MessageService

db_depends = Annotated[Session, Depends(get_db)]
service_dep = Annotated[MessageService, Depends(get_message_service)]

router = APIRouter()

# Open Question (design.md) resuelta: 3 mensajes cada 10 minutos por IP.
CONTACT_RATE_LIMIT = 3
CONTACT_RATE_WINDOW_SECONDS = 10 * 60

# Ventana deslizante en memoria: ip -> timestamps (time.monotonic) de los
# intentos dentro de la ventana. Solo vive en el proceso actual.
_contact_attempts: dict[str, list[float]] = {}


def reset_contact_rate_limit() -> None:
    """Vacía la ventana por IP (se usa en tests y en un arranque limpio)."""
    _contact_attempts.clear()


def _enforce_contact_rate_limit(request: Request) -> None:
    """Lanza 429 si la IP excedió el límite dentro de la ventana deslizante."""
    ip_address = request.client.host if request.client else "unknown"
    now = time.monotonic()
    recent_attempts = [
        attempted_at
        for attempted_at in _contact_attempts.get(ip_address, [])
        if now - attempted_at < CONTACT_RATE_WINDOW_SECONDS
    ]

    if len(recent_attempts) >= CONTACT_RATE_LIMIT:
        retry_after_seconds = (
            int(CONTACT_RATE_WINDOW_SECONDS - (now - recent_attempts[0])) + 1
        )
        _contact_attempts[ip_address] = recent_attempts
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many contact messages, try again later",
            headers={"Retry-After": str(retry_after_seconds)},
        )

    recent_attempts.append(now)
    _contact_attempts[ip_address] = recent_attempts


@router.post("", status_code=status.HTTP_201_CREATED, name="create_contact_message")
def create_contact_message(
    message: MessageCreate,
    request: Request,
    db: db_depends,
    service: service_dep,
):
    """Recibir un mensaje del formulario público de contacto.

    Respuesta 201 siempre que no haya error de validación: un envío con el
    honeypot relleno devuelve también éxito (mismo cuerpo de respuesta)
    pero no se persiste. Los errores de validación 422 nombran el campo
    ofensor en `loc` (p. ej. `["body", "email"]`).
    """
    _enforce_contact_rate_limit(request)

    if message.website:
        return {"detail": "Message received"}

    service.create(db, message)
    return {"detail": "Message received"}
