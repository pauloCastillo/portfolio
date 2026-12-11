from services.base_service import BaseService
from repositories.testimonial_repo import TestimonialRepository


class TestimonialService(BaseService[TestimonialRepository]):
    """
    Service Pattern - Lógica de negocio para Testimonial.
    Sigue el principio de Single Responsibility (SRP).

    Mismo patrón de publicación que projects/posts: nace como borrador
    (`published=False`) y el feed público solo ve los publicados.
    """

    def __init__(self):
        super().__init__(TestimonialRepository())

    def list_published(self, db):
        """Feed público de testimonios publicados (vacío → `[]`)."""
        return self.repository.list_published(db)

    def list_all_ordered(self, db):
        """Todos los testimonios para el panel admin (vacío → `[]`)."""
        return self.repository.list_all_ordered(db)
