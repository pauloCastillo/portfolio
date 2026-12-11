
from sqlalchemy import Boolean, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from core.database import Base


class Testimonial(Base):
    """Testimonio de un cliente, con el mismo patrón de publicación que
    Project: nace como borrador (`published=False`) y solo aparece en el
    feed público cuando un admin lo publica."""

    __tablename__ = "testimonial"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    author_name: Mapped[str] = mapped_column(String(255), nullable=False)
    author_role: Mapped[str | None] = mapped_column(String(255), nullable=True, default=None)
    body: Mapped[str] = mapped_column(Text, nullable=False)
    published: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
