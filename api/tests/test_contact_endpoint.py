"""Task 3.1: endpoint público de contacto (spec contact-messaging).

Cubre: válido → 201 + persiste; campo vacío / email inválido → 422
nombrando el campo; honeypot → 201 sin persistir; exceso → 429.
"""

from sqlalchemy import select

from db.models.messages import Message

VALID_PAYLOAD = {
    "name": "Paulo Castillo",
    "email": "cliente@ejemplo.com",
    "service_type": "Desarrollo web",
    "body": "Quiero un presupuesto para una landing.",
}


def _stored_messages(db_session):
    return db_session.execute(select(Message)).scalars().all()


def test_valid_submission_is_stored(client, db_session):
    """Un envío válido responde 201 y persiste el mensaje con sus campos."""
    response = client.post("/api/v1/contact", json=VALID_PAYLOAD)

    assert response.status_code == 201
    assert response.json() == {"detail": "Message received"}

    stored = _stored_messages(db_session)
    assert len(stored) == 1
    assert stored[0].name == "Paulo Castillo"
    assert stored[0].email == "cliente@ejemplo.com"
    assert stored[0].service_type == "Desarrollo web"
    assert stored[0].body == "Quiero un presupuesto para una landing."
    assert stored[0].is_read is False
    assert stored[0].created_at is not None


def test_empty_required_field_is_rejected_naming_the_field(client, db_session):
    """Un `name` vacío (o de solo espacios) produce 422 nombrando el campo."""
    response = client.post(
        "/api/v1/contact", json={**VALID_PAYLOAD, "name": "   "}
    )

    assert response.status_code == 422
    assert '"name"' in response.text
    assert _stored_messages(db_session) == []


def test_invalid_email_is_rejected_naming_the_field(client, db_session):
    """Un email inválido produce 422 nombrando el campo ofensor."""
    response = client.post(
        "/api/v1/contact", json={**VALID_PAYLOAD, "email": "no-es-un-email"}
    )

    assert response.status_code == 422
    assert '"email"' in response.text
    assert _stored_messages(db_session) == []


def test_missing_body_is_rejected_naming_the_field(client, db_session):
    """Un campo requerido ausente produce 422 nombrando el campo."""
    payload = {key: value for key, value in VALID_PAYLOAD.items() if key != "body"}
    response = client.post("/api/v1/contact", json=payload)

    assert response.status_code == 422
    assert '"body"' in response.text
    assert _stored_messages(db_session) == []


def test_honeypot_returns_success_without_persisting(client, db_session):
    """El honeypot `website` relleno devuelve 201 pero no guarda nada."""
    response = client.post(
        "/api/v1/contact",
        json={**VALID_PAYLOAD, "website": "http://spam.example"},
    )

    assert response.status_code == 201
    assert response.json() == {"detail": "Message received"}
    assert _stored_messages(db_session) == []


def test_rate_limit_returns_429_and_stops_persisting(client, db_session):
    """A la cuarta petición en la ventana se responde 429 sin persistir más."""
    for _ in range(3):
        assert client.post("/api/v1/contact", json=VALID_PAYLOAD).status_code == 201

    response = client.post("/api/v1/contact", json=VALID_PAYLOAD)

    assert response.status_code == 429
    assert "Retry-After" in response.headers
    assert len(_stored_messages(db_session)) == 3
