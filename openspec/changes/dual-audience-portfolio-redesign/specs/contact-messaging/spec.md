# Spec Delta

## Purpose

Recepción pública de mensajes de contacto mediante formulario con validación y protección anti-spam, y su consulta exclusiva desde el panel de administración autenticado.

## ADDED Requirements

### Requirement: Public contact form accepts structured inquiries

The system SHALL provide a public contact form (on the home contact section and `/servicios`) with at least name, email, optional service type and message fields, and SHALL store valid submissions as messages.

#### Scenario: Valid submission is stored

- **WHEN** a visitor submits the form with valid name, email and message
- **THEN** the system responds with success confirmation
- **AND** a message record is persisted with the submitted fields

#### Scenario: Required fields are validated

- **WHEN** a visitor submits the form with an empty required field or invalid email
- **THEN** the system responds with a validation error naming the offending field
- **AND** no message record is created

### Requirement: Submissions are protected against spam

The system SHALL reject or discard abusive submissions: requests exceeding a per-source rate limit SHALL receive a rate-limit error, and submissions filling a hidden honeypot field SHALL NOT be stored while still returning a success response to the client.

#### Scenario: Rate limit exceeded

- **WHEN** the same source submits more messages than the allowed limit within the configured window
- **THEN** the system responds with a rate-limit error
- **AND** no additional message is stored

#### Scenario: Honeypot triggered

- **WHEN** a submission includes a value in the hidden honeypot field
- **THEN** the system responds with success
- **AND** no message record is created

### Requirement: Messages are visible only to authenticated admins

The system SHALL list stored messages in the admin panel for authenticated users only, and SHALL reject unauthenticated access to message data with `401`.

#### Scenario: Admin reads messages

- **WHEN** an authenticated admin opens the messages view
- **THEN** stored messages are listed with their fields and received date

#### Scenario: Unauthenticated access is rejected

- **WHEN** a request without valid credentials hits the messages endpoint
- **THEN** the system responds `401` and returns no message data

### Requirement: Contact entry points work without external email clients

The system SHALL make the contact form reachable from the home contact section, `/servicios` and the navbar CTA, so visitors never depend on a configured mail client or external messaging service to make contact.

#### Scenario: Navbar CTA reaches the form

- **WHEN** a visitor clicks the navbar CTA on any public page
- **THEN** the visitor lands with the contact form visible
