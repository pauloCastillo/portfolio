"""Schemas Pydantic para los mensajes del formulario de contacto.

Los mensajes contienen datos personales del remitente: `MessageResponse`
solo se usa en los endpoints admin autenticados (no hay export público).
"""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class MessageCreate(BaseModel):
    """Payload del formulario público de contacto (spec contact-messaging).

    - `name`, `email` y `body` son obligatorios: un valor vacío o de solo
      espacios produce un error de validación 422 que nombra el campo
      ofensor (FastAPI incluye el campo en `loc`).
    - `website` es el honeypot (design.md D3): los bots suelen rellenar el
      campo oculto; el endpoint responde éxito sin persistir nada.
      `exclude=True` garantiza que nunca llegue a la tabla `message`,
      aunque el repositorio haga `model_dump()` del schema completo.
    """

    name: str = Field(..., min_length=1, max_length=255, example="Paulo Castillo")
    email: EmailStr = Field(..., example="cliente@ejemplo.com")
    service_type: str | None = Field(None, max_length=100, example="Desarrollo web")
    body: str = Field(..., min_length=1, example="Quiero un presupuesto para una landing.")
    website: str | None = Field(
        default=None,
        exclude=True,
        max_length=255,
        description="Honeypot anti-spam: campo oculto que un usuario real nunca rellena.",
    )

    @field_validator("name", "body", mode="before")
    @classmethod
    def strip_text_fields(cls, value):
        """Recorta espacios para que un campo de solo espacios cuente como vacío."""
        if isinstance(value, str):
            return value.strip()
        return value

    @field_validator("service_type", mode="before")
    @classmethod
    def normalize_service_type(cls, value):
        """Un tipo de servicio vacío (o de solo espacios) se guarda como `None`."""
        if isinstance(value, str):
            return value.strip() or None
        return value


class MessageResponse(BaseModel):
    """Mensaje persistido, tal y como lo lista el panel de administración."""

    model_config = ConfigDict(from_attributes=True)

    id: int = Field(..., example=1)
    name: str = Field(..., example="Paulo Castillo")
    email: str = Field(..., example="cliente@ejemplo.com")
    service_type: str | None = Field(None, example="Desarrollo web")
    body: str = Field(..., example="Quiero un presupuesto para una landing.")
    is_read: bool = Field(default=False, example=False)
    created_at: datetime = Field(..., example="2026-01-01T12:00:00")
