from typing import Annotated

from fastapi import APIRouter, status, Depends
from sqlalchemy.orm import Session

from db.schemas.post_dto import PostCreate, PostResponse, PostUpdate
from core.database import get_db
from services.post_service import PostService
from core.dependencies import get_post_service, get_current_user
from db.models.users import User


db_depends = Annotated[Session, Depends(get_db)]
service_dep = Annotated[PostService, Depends(get_post_service)]
current_user_dep = Annotated[User, Depends(get_current_user)]


router = APIRouter()


@router.get("/", name="posts")
def read_posts(db: db_depends, service: service_dep, current_user: current_user_dep):
    """Obtener todos los posts."""
    return service.get_all(db)


@router.get("/published", name="published_posts")
def read_published_posts(db: db_depends, service: service_dep):
    """Obtener solo posts publicados. Endpoint público."""
    return service.get_published_posts(db)


@router.get("/{post_id}", name="specific_post")
def read_post(post_id: int, db: db_depends, service: service_dep):
    """Obtener un post publicado por ID. Endpoint público."""
    return service.get_published_post_by_id(db, post_id)


@router.get("/draft/{post_id}", name="admin_post")
def read_admin_post(post_id: int, db: db_depends, service: service_dep, current_user: current_user_dep):
    """Obtener un post, incluido un borrador, para el panel autenticado."""
    return service.get_by_id(db, post_id)


@router.post("/", response_model=PostResponse, name="create_post", status_code=status.HTTP_201_CREATED)
def create_post(post: PostCreate, db: db_depends, service: service_dep, current_user: current_user_dep):
    """Crear nuevo post.

    El autor se deriva siempre de la sesión y cualquier `author_id`
    enviado por el cliente se ignora. Se asigna como `str` para que el
    repositorio persista el mismo tipo que la columna `String` espera.
    """
    post.author_id = str(current_user.id)
    return service.create(db, post)


@router.put("/{post_id}", response_model=PostResponse, name="update_post")
def update_post(post_id: int, post: PostUpdate, db: db_depends, service: service_dep, current_user: current_user_dep):
    """Actualizar post existente."""
    return service.update(db, post_id, post)


@router.delete("/{post_id}", name="delete_post", status_code=status.HTTP_204_NO_CONTENT)
def delete_post(post_id: int, db: db_depends, service: service_dep, current_user: current_user_dep):
    """Eliminar post."""
    service.delete(db, post_id)
