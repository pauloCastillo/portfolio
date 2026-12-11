"""Public detail endpoints must never expose unpublished content."""

from db.models.posts import Post
from db.models.projects import Project


def test_public_project_detail_hides_draft_but_admin_can_read_it(client, db_session, test_user, token):
    draft = Project(user_id=test_user.id, title="Private project", description="Draft", published=False)
    db_session.add(draft)
    db_session.commit()

    assert client.get(f"/api/v1/projects/{draft.id}").status_code == 404
    response = client.get(
        f"/api/v1/projects/draft/{draft.id}",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    assert response.json()["title"] == "Private project"
    assert client.get(f"/api/v1/projects/draft/{draft.id}").status_code == 401


def test_public_post_detail_hides_draft_but_admin_can_read_it(client, db_session, test_user, token):
    draft = Post(author_id=test_user.id, title="Private post", content="Draft", published=False)
    db_session.add(draft)
    db_session.commit()

    assert client.get(f"/api/v1/posts/{draft.id}").status_code == 404
    response = client.get(
        f"/api/v1/posts/draft/{draft.id}",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert response.status_code == 200
    assert response.json()["title"] == "Private post"
    assert client.get(f"/api/v1/posts/draft/{draft.id}").status_code == 401


def test_published_detail_remains_public(client, test_project, test_post):
    assert client.get(f"/api/v1/projects/{test_project.id}").status_code == 200
    assert client.get(f"/api/v1/posts/{test_post.id}").status_code == 200


def test_empty_skill_and_experience_feeds_are_public_empty_collections(client):
    skills_response = client.get("/api/v1/skills/")
    experiences_response = client.get("/api/v1/experiences/")

    assert skills_response.status_code == 200
    assert skills_response.json() == []
    assert experiences_response.status_code == 200
    assert experiences_response.json() == []


def test_skill_and_experience_writes_remain_admin_only(client):
    skill_payload = {"name": "Python", "level": 80}
    experience_payload = {
        "user_id": "123e4567-e89b-12d3-a456-426614174000",
        "company": "Example",
        "role": "Developer",
        "description": "Builds software.",
        "start_date": "2024-01-01T00:00:00Z",
    }

    assert client.post("/api/v1/skills/", json=skill_payload).status_code == 401
    assert client.post("/api/v1/experiences/", json=experience_payload).status_code == 401
    assert client.delete("/api/v1/skills/1").status_code == 401
    assert client.delete("/api/v1/experiences/1").status_code == 401
