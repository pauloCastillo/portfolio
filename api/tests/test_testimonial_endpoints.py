"""Task 3.3: endpoints de testimonios - feed público + CRUD admin.

Los borradores no aparecen en el feed público; todo el CRUD exige
autenticación (mismo patrón de publicación que projects/posts).
"""

from db.models.testimonials import Testimonial


def _create_testimonial(db_session, **overrides):
    fields = {
        "author_name": "Cliente Satisfecho",
        "body": "Trabajo excelente, entregó a tiempo.",
    }
    fields.update(overrides)
    testimonial = Testimonial(**fields)
    db_session.add(testimonial)
    db_session.commit()
    db_session.refresh(testimonial)
    return testimonial


def test_public_feed_shows_only_published_testimonials(client, db_session):
    """El feed público incluye publicados y excluye borradores."""
    draft = _create_testimonial(db_session, body="Borrador sin publicar")
    published = _create_testimonial(
        db_session, body="Testimonio publicado", published=True
    )

    response = client.get("/api/v1/testimonials/published")

    assert response.status_code == 200
    payload = response.json()
    assert [testimonial["id"] for testimonial in payload] == [published.id]
    assert all(testimonial["published"] for testimonial in payload)
    assert draft.id not in [testimonial["id"] for testimonial in payload]


def test_public_feed_returns_empty_list_without_published(client, db_session):
    """Solo borradores en BD → feed público 200 con lista vacía."""
    _create_testimonial(db_session, body="Único borrador")

    response = client.get("/api/v1/testimonials/published")

    assert response.status_code == 200
    assert response.json() == []


def test_admin_endpoints_require_authentication(client, db_session):
    """Todo el CRUD admin sin credenciales → 401."""
    testimonial = _create_testimonial(db_session)

    assert client.get("/api/v1/testimonials/").status_code == 401
    assert (
        client.post(
            "/api/v1/testimonials/",
            json={"author_name": "Nuevo", "body": "Texto"},
        ).status_code
        == 401
    )
    assert (
        client.put(
            f"/api/v1/testimonials/{testimonial.id}", json={"published": True}
        ).status_code
        == 401
    )
    assert (
        client.delete(f"/api/v1/testimonials/{testimonial.id}").status_code == 401
    )


def test_admin_lists_drafts_and_published(auth_client, db_session):
    """El listado admin ve borradores y publicados."""
    draft = _create_testimonial(db_session, body="Borrador")
    published = _create_testimonial(
        db_session, body="Publicado", published=True
    )

    response = auth_client.get("/api/v1/testimonials/")

    assert response.status_code == 200
    ids = [testimonial["id"] for testimonial in response.json()]
    assert sorted(ids) == sorted([draft.id, published.id])


def test_admin_reads_single_testimonial_including_draft(auth_client, db_session):
    """Detalle admin de un borrador → 200 con sus campos."""
    draft = _create_testimonial(
        db_session, author_name="Cliente Borrador", body="Aún no sale"
    )

    response = auth_client.get(f"/api/v1/testimonials/{draft.id}")

    assert response.status_code == 200
    assert response.json()["author_name"] == "Cliente Borrador"
    assert response.json()["published"] is False


def test_admin_creates_publishes_and_deletes_testimonial(auth_client, client, db_session):
    """Flujo completo: crear borrador → no aparece → publicar → aparece → borrar."""
    created = auth_client.post(
        "/api/v1/testimonials/",
        json={
            "author_name": "Cliente Nuevo",
            "author_role": "CTO, Acme",
            "body": "Entregó antes de plazo.",
        },
    )
    assert created.status_code == 201
    testimonial_id = created.json()["id"]
    assert created.json()["published"] is False

    # Borrador: fuera del feed público
    assert client.get("/api/v1/testimonials/published").json() == []

    published = auth_client.put(
        f"/api/v1/testimonials/{testimonial_id}", json={"published": True}
    )
    assert published.status_code == 200
    assert published.json()["published"] is True

    # Publicado: dentro del feed público
    feed = client.get("/api/v1/testimonials/published")
    assert [testimonial["id"] for testimonial in feed.json()] == [testimonial_id]

    assert (
        auth_client.delete(f"/api/v1/testimonials/{testimonial_id}").status_code
        == 204
    )
    assert client.get("/api/v1/testimonials/published").json() == []
