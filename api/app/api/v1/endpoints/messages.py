"""Endpoints admin de mensajes recibidos (spec contact-messaging, task 3.2).

Los mensajes contienen datos personales del remitente: solo son legibles
y borrables desde aquí con sesión de administrador (401 sin credenciales,
sin export público). Retención: se borran manualmente desde el panel; no
hay purga automática ni copias externas.
"""

from typing import Annotated

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from core.database import get_db
from core.dependencies import get_message_service, get_current_user
from db.models.users import User
from db.schemas.message_dto import MessageResponse
from services.message_service import MessageService

db_depends = Annotated[Session, Depends(get_db)]
service_dep = Annotated[MessageService, Depends(get_message_service)]
current_user_dep = Annotated[User, Depends(get_current_user)]

router = APIRouter()


@router.get("/", response_model=list[MessageResponse], name="messages")
def read_messages(db: db_depends, service: service_dep, current_user: current_user_dep):
    """Listar mensajes recibidos (más recientes primero), con `created_at` e `is_read`."""
    return service.list_received(db)


@router.delete("/{message_id}", name="delete_message", status_code=status.HTTP_204_NO_CONTENT)
def delete_message(
    message_id: int,
    db: db_depends,
    service: service_dep,
    current_user: current_user_dep,
):
    """Eliminar un mensaje (retención: borrado manual desde el panel admin)."""
    service.delete(db, message_id)
