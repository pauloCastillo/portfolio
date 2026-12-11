"""
Model Tests - Modelos nuevos del change dual-audience-portfolio-redesign
(tareas 2.1/2.2): Message, Testimonial y la columna Project.metrics.
"""

from sqlalchemy import select

from db.models.messages import Message
from db.models.testimonials import Testimonial
from db.models.projects import Project


class TestMessageModel:
    """Tests para el modelo Message (mensajes del formulario de contacto)."""

    def test_message_is_persisted_with_submitted_fields(self, db_session):
        """Test que un mensaje se guarda con los campos enviados."""
        message = Message(
            name="Paulo Castillo",
            email="paulo@example.com",
            service_type="Desarrollo web",
            body="Hola, quiero un presupuesto para una landing.",
        )
        db_session.add(message)
        db_session.commit()

        stored = db_session.execute(
            select(Message).where(Message.id == message.id)
        ).scalar_one()
        assert stored.name == "Paulo Castillo"
        assert stored.email == "paulo@example.com"
        assert stored.service_type == "Desarrollo web"
        assert stored.body == "Hola, quiero un presupuesto para una landing."

    def test_message_service_type_is_optional(self, db_session):
        """Test que service_type admite None (campo opcional del formulario)."""
        message = Message(
            name="Paulo Castillo",
            email="paulo@example.com",
            service_type=None,
            body="Consulta general.",
        )
        db_session.add(message)
        db_session.commit()

        stored = db_session.execute(
            select(Message).where(Message.id == message.id)
        ).scalar_one()
        assert stored.service_type is None

    def test_message_is_unread_by_default(self, db_session):
        """Test que un mensaje nuevo nace sin leer (is_read=False)."""
        message = Message(
            name="Paulo Castillo",
            email="paulo@example.com",
            body="Consulta general.",
        )
        db_session.add(message)
        db_session.commit()

        stored = db_session.execute(
            select(Message).where(Message.id == message.id)
        ).scalar_one()
        assert stored.is_read is False

    def test_message_created_at_is_set_automatically(self, db_session):
        """Test que created_at se rellena solo al persistir el mensaje."""
        message = Message(
            name="Paulo Castillo",
            email="paulo@example.com",
            body="Consulta general.",
        )
        db_session.add(message)
        db_session.commit()

        stored = db_session.execute(
            select(Message).where(Message.id == message.id)
        ).scalar_one()
        assert stored.created_at is not None


class TestTestimonialModel:
    """Tests para el modelo Testimonial (testimonios de clientes)."""

    def test_testimonial_is_created_as_draft_by_default(self, db_session):
        """Test que un testimonio nuevo nace en borrador (published=False)."""
        testimonial = Testimonial(
            author_name="Cliente Satisfecho",
            body="Trabajo excelente, entregó a tiempo.",
        )
        db_session.add(testimonial)
        db_session.commit()

        stored = db_session.execute(
            select(Testimonial).where(Testimonial.id == testimonial.id)
        ).scalar_one()
        assert stored.published is False

    def test_testimonial_is_persisted_with_submitted_fields(self, db_session):
        """Test que un testimonio publicado se guarda con todos los campos."""
        testimonial = Testimonial(
            author_name="Cliente Satisfecho",
            author_role="CEO, Acme",
            body="Trabajo excelente, entregó a tiempo.",
            published=True,
        )
        db_session.add(testimonial)
        db_session.commit()

        stored = db_session.execute(
            select(Testimonial).where(Testimonial.id == testimonial.id)
        ).scalar_one()
        assert stored.author_name == "Cliente Satisfecho"
        assert stored.author_role == "CEO, Acme"
        assert stored.body == "Trabajo excelente, entregó a tiempo."
        assert stored.published is True

    def test_testimonial_author_role_is_optional(self, db_session):
        """Test que author_role admite None (testimonio sin cargo)."""
        testimonial = Testimonial(
            author_name="Cliente Satisfecho",
            author_role=None,
            body="Trabajo excelente.",
        )
        db_session.add(testimonial)
        db_session.commit()

        stored = db_session.execute(
            select(Testimonial).where(Testimonial.id == testimonial.id)
        ).scalar_one()
        assert stored.author_role is None


class TestProjectMetrics:
    """Tests para la columna Project.metrics (JSON nullable)."""

    def test_metrics_is_null_when_not_provided(self, db_session, test_project):
        """Test que un proyecto sin métricas devuelve metrics=None."""
        stored = db_session.execute(
            select(Project).where(Project.id == test_project.id)
        ).scalar_one()
        assert stored.metrics is None

    def test_metrics_stores_json_object(self, db_session, test_user):
        """Test que metrics persiste y devuelve el objeto JSON guardado."""
        project = Project(
            user_id=test_user.id,
            title="SuperMoxie",
            description="Landing page para startup",
            metrics={"conversion_rate": 12, "visits": 340},
        )
        db_session.add(project)
        db_session.commit()

        stored = db_session.execute(
            select(Project).where(Project.id == project.id)
        ).scalar_one()
        assert stored.metrics == {"conversion_rate": 12, "visits": 340}
