# post-publishing Specification

## Purpose

Permite que un administrador autenticado cree posts del blog como borrador o publicados, con la autoría asignada por el servidor desde la sesión en lugar de exigirla al cliente.

## Requirements

### Requirement: Server-derived post authorship

The system SHALL assign the `author_id` of a newly created post from the authenticated session (`current_user`) and SHALL ignore any `author_id` value sent by the client.

#### Scenario: Create post without author_id succeeds

- **WHEN** an authenticated admin sends `POST posts/` with title, content and `published` but without `author_id`
- **THEN** the system responds `201` with the created post whose `author_id` equals the authenticated user's id

#### Scenario: Client-sent author_id is ignored

- **WHEN** an authenticated admin sends `POST posts/` including an `author_id` different from their own
- **THEN** the system creates the post authored by the authenticated user, not by the sent `author_id`

#### Scenario: Unauthenticated create is rejected

- **WHEN** a request without valid credentials hits `POST posts/`
- **THEN** the system responds `401` and creates nothing

### Requirement: Draft posts stay out of the public feed

The system SHALL persist posts created with `published: false` as drafts that are visible in the admin panel and absent from the public published-posts feed.

#### Scenario: Draft post is hidden publicly

- **WHEN** an admin creates a post with `published: false`
- **THEN** the post appears in the admin list with DRAFT status
- **THEN** the post does NOT appear in `GET posts/published`

### Requirement: Published posts appear in the public feed

The system SHALL include posts created or updated with `published: true` in the public published-posts feed, rendering the markdown `content` as formatted text (never raw markdown) and including the cover image when present. Publishing from the admin composer SHALL also trigger a share intent for each selected social network.

#### Scenario: Published post is publicly visible

- **WHEN** an admin creates a post with `published: true`
- **THEN** the post appears in the admin list with PUBLISHED status
- **THEN** the post appears in `GET posts/published`

#### Scenario: Published content renders formatted, not raw

- **WHEN** a published post with markdown (`**bold**`, `# Heading`, `[link](url)`, tables, code) is viewed publicly or in the composer preview
- **THEN** the system renders formatted text (bold, headings, links, tables, code blocks) instead of raw markdown characters

#### Scenario: Publish opens share for selected networks

- **WHEN** an admin publishes with LinkedIn and X selected
- **THEN** the system saves the post with `published: true` and opens a share intent per selected network

### Requirement: Post creation validates required content

The system SHALL reject post creation when `title` or `content` are empty, responding with a validation error that names the offending field.

#### Scenario: Empty content is rejected with field detail

- **WHEN** an admin submits a new post with empty content
- **THEN** the system responds with a validation error identifying `content`
- **THEN** no post is created

### Requirement: Posts support an optional cover image

The system SHALL accept and persist an optional `image_file` for posts and SHALL display it in the admin cards, the composer, and the public post view when present.

#### Scenario: Post with image shows it publicly

- **WHEN** an admin publishes a post with a cover image
- **THEN** the public post view displays the image

#### Scenario: Post without image still publishes

- **WHEN** an admin publishes a post without a cover image
- **THEN** the post is created with no image and renders without an image block
