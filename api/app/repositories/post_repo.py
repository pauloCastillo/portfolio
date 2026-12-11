from domain.generic_repository import GenericRepository
from db.models.posts import Post
from fastapi import HTTPException, status
from sqlalchemy import select


class PostRepository(GenericRepository[Post]):
    """
    Repository Pattern - Implementación específica para Post.
    """

    def __init__(self):
        super().__init__(Post)

    def get_published_posts(self, db):
        """Método específico del dominio para obtener posts publicados."""
        from sqlalchemy import select

        result = db.execute(
            select(self.model).where(self.model.published == True)
        )
        return result.scalars().all()

    def get_published_post_by_id(self, db, id: int):
        """Buscar un post publicado; ocultar borradores con 404."""
        item = db.execute(
            select(self.model).where(self.model.id == id, self.model.published == True)
        ).scalars().first()
        if item is None:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Published Post not found")
        return item

    def get_by_author(self, db, author_id):
        """Método específico del dominio para obtener posts de un autor."""
        from sqlalchemy import select

        result = db.execute(
            select(self.model).where(self.model.author_id == author_id)
        )
        return result.scalars().all()
