"""Endpoints de testimonios: feed público + CRUD admin (task 3.3).

Mismo patrón de publicación que projects/posts: un testimonio nace como
borrador (`published=False`) y solo aparece en el feed público cuando un
admin lo publica. Las operaciones de escritura y el listado completo
exigen autenticación (401 sin sesión).
"""

from typing import Annotated

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from core.database import get_db
from core.dependencies import get_testimonial_service, get_current_user
from db.models.users import User
from db.schemas.testimonial_dto import (
    TestimonialCreate,
    TestimonialResponse,
    TestimonialUpdate,
)
from services.testimonial_service import TestimonialService

db_depends = Annotated[Session, Depends(get_db)]
service_dep = Annotated[TestimonialService, Depends(get_testimonial_service)]
current_user_dep = Annotated[User, Depends(get_current_user)]

router = APIRouter()


# Debe registrarse antes de `/{testimonial_id}`: ambos son de un solo
# segmento y FastAPI matchea en orden de declaración.
@router.get("/published", response_model=list[TestimonialResponse], name="published_testimonials")
def read_published_testimonials(db: db_depends, service: service_dep):
    """Feed público: solo testimonios publicados (borradores no aparecen)."""
    return service.list_published(db)


@router.get("/", response_model=list[TestimonialResponse], name="testimonials")
def read_testimonials(db: db_depends, service: service_dep, current_user: current_user_dep):
    """Listar todos los testimonios, borradores incluidos. Solo admin."""
    return service.list_all_ordered(db)


@router.post("/", response_model=TestimonialResponse, name="create_testimonial", status_code=status.HTTP_201_CREATED)
def create_testimonial(
    testimonial: TestimonialCreate,
    db: db_depends,
    service: service_dep,
    current_user: current_user_dep,
):
    """Crear testimonio (borrador por defecto, salvo que se indique `published`)."""
    return service.create(db, testimonial)


@router.get("/{testimonial_id}", response_model=TestimonialResponse, name="specific_testimonial")
def read_testimonial(
    testimonial_id: int,
    db: db_depends,
    service: service_dep,
    current_user: current_user_dep,
):
    """Obtener un testimonio por ID (incluidos borradores). Solo admin."""
    return service.get_by_id(db, testimonial_id)


@router.put("/{testimonial_id}", response_model=TestimonialResponse, name="update_testimonial")
def update_testimonial(
    testimonial_id: int,
    testimonial: TestimonialUpdate,
    db: db_depends,
    service: service_dep,
    current_user: current_user_dep,
):
    """Actualizar testimonio (p. ej. publicarlo con `published: true`). Solo admin."""
    return service.update(db, testimonial_id, testimonial)


@router.delete("/{testimonial_id}", name="delete_testimonial", status_code=status.HTTP_204_NO_CONTENT)
def delete_testimonial(
    testimonial_id: int,
    db: db_depends,
    service: service_dep,
    current_user: current_user_dep,
):
    """Eliminar testimonio. Solo admin."""
    service.delete(db, testimonial_id)
