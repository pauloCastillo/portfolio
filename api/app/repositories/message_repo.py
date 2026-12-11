from sqlalchemy import select

from domain.generic_repository import GenericRepository
from db.models.messages import Message


class MessageRepository(GenericRepository[Message]):
    """
    Repository Pattern - Implementación específica para Message.
    Hereda la lógica CRUD del GenericRepository (DRY principle).
    """

    def __init__(self):
        super().__init__(Message)

    def list_received(self, db):
        """Bandeja de mensajes, del más reciente al más antiguo.

        A diferencia de `get_all`, una bandeja vacía devuelve `[]` (200)
        en lugar de 404: no hay nada que listar, pero no es un error.
        """
        result = db.execute(
            select(self.model).order_by(
                self.model.created_at.desc(),
                self.model.id.desc(),
            )
        )
        return result.scalars().all()
