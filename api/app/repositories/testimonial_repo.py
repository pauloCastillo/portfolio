from sqlalchemy import select

from domain.generic_repository import GenericRepository
from db.models.testimonials import Testimonial


class TestimonialRepository(GenericRepository[Testimonial]):
    """
    Repository Pattern - Implementación específica para Testimonial.
    Hereda la lógica CRUD del GenericRepository (DRY principle).
    """

    def __init__(self):
        super().__init__(Testimonial)

    def list_published(self, db):
        """Feed público: solo testimonios publicados; vacío → `[]` (200)."""
        result = db.execute(
            select(self.model)
            .where(self.model.published == True)
            .order_by(self.model.id.desc())
        )
        return result.scalars().all()

    def list_all_ordered(self, db):
        """Todos los testimonios para el panel admin; vacío → `[]` (200)."""
        result = db.execute(
            select(self.model).order_by(self.model.id.desc())
        )
        return result.scalars().all()
