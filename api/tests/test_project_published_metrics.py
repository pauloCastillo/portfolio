"""Task 3.4: `metrics` en el payload de GET /projects/published."""

from db.models.projects import Project


def test_published_feed_includes_metrics_and_excludes_drafts(client, db_session, test_user):
    """Proyecto con métricas → objeto; sin métricas → null; drafts → fuera."""
    with_metrics = Project(
        user_id=test_user.id,
        title="SuperMoxie",
        description="Landing page para startup",
        published=True,
        metrics={"conversion_rate": 12, "visits": 340},
    )
    without_metrics = Project(
        user_id=test_user.id,
        title="Proyecto sin métricas",
        description="Otro proyecto publicado",
        published=True,
    )
    draft = Project(
        user_id=test_user.id,
        title="Borrador privado",
        description="No debe aparecer",
        published=False,
        metrics={"visits": 1},
    )
    db_session.add_all([with_metrics, without_metrics, draft])
    db_session.commit()

    response = client.get("/api/v1/projects/published")

    assert response.status_code == 200
    payload = response.json()
    by_title = {project["title"]: project for project in payload}

    # Los drafts siguen excluidos
    assert set(by_title) == {"SuperMoxie", "Proyecto sin métricas"}
    assert by_title["SuperMoxie"]["metrics"] == {"conversion_rate": 12, "visits": 340}
    assert by_title["Proyecto sin métricas"]["metrics"] is None


def test_published_feed_without_projects_returns_empty_list(client, db_session):
    """Feed vacío → 200 con lista vacía (sin proyectos no hay métricas)."""
    response = client.get("/api/v1/projects/published")

    assert response.status_code == 200
    assert response.json() == []
