"""Task 3.2: endpoints admin de mensajes (spec contact-messaging).

Los mensajes son datos personales: sin credenciales → 401; autenticado →
200 con fecha (`created_at`) y estado (`is_read`); borrado también protegido.
"""

from datetime import UTC, datetime, timedelta

from sqlalchemy import select

from db.models.messages import Message


def _create_message(db_session, **overrides):
    fields = {
        "name": "Paulo Castillo",
        "email": "cliente@ejemplo.com",
        "body": "Consulta general.",
    }
    fields.update(overrides)
    message = Message(**fields)
    db_session.add(message)
    db_session.commit()
    db_session.refresh(message)
    return message


def test_message_list_requires_authentication(client):
    """GET /messages sin credenciales → 401 y sin datos."""
    response = client.get("/api/v1/messages/")

    assert response.status_code == 401
    assert "Paulo" not in response.text


def test_message_delete_requires_authentication(client, db_session):
    """DELETE /messages/{id} sin credenciales → 401 y el mensaje sigue ahí."""
    message = _create_message(db_session)

    response = client.delete(f"/api/v1/messages/{message.id}")

    assert response.status_code == 401
    assert len(db_session.execute(select(Message)).scalars().all()) == 1


def test_admin_lists_messages_with_date_and_read_state(auth_client, db_session):
    """Autenticado → 200 con los mensajes, su fecha y su estado de lectura."""
    older = _create_message(
        db_session,
        body="Mensaje antiguo",
        created_at=datetime.now(UTC) - timedelta(hours=2),
    )
    newer = _create_message(
        db_session,
        body="Mensaje reciente",
        created_at=datetime.now(UTC),
    )

    response = auth_client.get("/api/v1/messages/")

    assert response.status_code == 200
    payload = response.json()
    # Más recientes primero
    assert [message["id"] for message in payload] == [newer.id, older.id]
    assert all("created_at" in message for message in payload)
    assert all(message["is_read"] is False for message in payload)
    assert payload[0]["body"] == "Mensaje reciente"


def test_admin_empty_inbox_returns_empty_list(auth_client):
    """Bandeja vacía → 200 con lista vacía (no 404)."""
    response = auth_client.get("/api/v1/messages/")

    assert response.status_code == 200
    assert response.json() == []


def test_admin_deletes_message(auth_client, db_session):
    """Autenticado → 204 y el mensaje desaparece de la bandeja."""
    message = _create_message(db_session)

    response = auth_client.delete(f"/api/v1/messages/{message.id}")

    assert response.status_code == 204
    assert db_session.execute(select(Message)).scalars().all() == []
