"""Schemas Pydantic para testimonios de clientes.

Mismo patrón de publicación que projects/posts: el testimonio nace en
borrador (`published=False`) y solo aparece en el feed público cuando un
admin lo publica.
"""

from pydantic import BaseModel, ConfigDict, Field, field_validator


def _strip_text(value):
    """Recorta espacios para que un campo de solo espacios cuente como vacío."""
    if isinstance(value, str):
        return value.strip()
    return value


class TestimonialCreate(BaseModel):
    """Nuevo testimonio creado desde el panel admin."""

    author_name: str = Field(..., min_length=1, max_length=255, example="Cliente Satisfecho")
    author_role: str | None = Field(None, max_length=255, example="CEO, Acme")
    body: str = Field(..., min_length=1, example="Trabajo excelente, entregó a tiempo.")
    published: bool = Field(default=False, example=False)

    @field_validator("author_name", "author_role", "body", mode="before")
    @classmethod
    def strip_text_fields(cls, value):
        return _strip_text(value)


class TestimonialUpdate(BaseModel):
    """Actualización parcial - todos los campos opcionales."""

    author_name: str | None = Field(None, min_length=1, max_length=255)
    author_role: str | None = Field(None, max_length=255)
    body: str | None = Field(None, min_length=1)
    published: bool | None = None

    @field_validator("author_name", "author_role", "body", mode="before")
    @classmethod
    def strip_text_fields(cls, value):
        return _strip_text(value)


class TestimonialResponse(BaseModel):
    """Testimonio persistido (feed público y panel admin)."""

    model_config = ConfigDict(from_attributes=True)

    id: int = Field(..., example=1)
    author_name: str = Field(..., example="Cliente Satisfecho")
    author_role: str | None = Field(None, example="CEO, Acme")
    body: str = Field(..., example="Trabajo excelente, entregó a tiempo.")
    published: bool = Field(default=False, example=False)
