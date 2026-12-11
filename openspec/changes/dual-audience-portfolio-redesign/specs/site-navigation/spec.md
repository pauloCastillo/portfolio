# Spec Delta

## Purpose

Garantiza que la navegación pública (navbar y footer) ofrezca en todo momento acceso claro y consistente a las secciones y páginas clave del sitio, con estética minimalista y contenido localizado.

## ADDED Requirements

### Requirement: Complete navbar on every public page

The system SHALL render a navbar on every public page containing links to Home, Servicios, Proyectos, CV and Blog, plus a primary CTA that leads to the contact form.

#### Scenario: Full navbar on nested public route

- **WHEN** a visitor opens `/cv` or any other public route
- **THEN** the navbar shows links for Home, Servicios, Proyectos, CV and Blog
- **AND** shows a CTA that navigates to the contact form

#### Scenario: Navbar on home keeps section anchors

- **WHEN** a visitor is on `/`
- **THEN** the Home entry and section links resolve to in-page anchors without a full navigation

### Requirement: Logo always returns to home

The system SHALL make the navbar logo a link to `/` from every route.

#### Scenario: Logo click from blog

- **WHEN** a visitor clicks the logo while on `/blog`
- **THEN** the browser navigates to `/`

### Requirement: Navbar keeps minimalist presentation

The system SHALL keep the navbar visually lightweight (no dense menus or mega-menus) while exposing all navigation entries, so it remains unobtrusive while reading content.

#### Scenario: All entries visible without overflow on desktop

- **WHEN** the navbar renders at desktop width
- **THEN** all five links and the CTA are visible in a single compact bar

### Requirement: Footer identifies the brand and social presence

The system SHALL render a footer on every public page with the brand name "Kastify", links to the owner's GitHub and LinkedIn profiles, and without placeholder notices such as "próximamente".

#### Scenario: Footer without placeholders

- **WHEN** a visitor scrolls to the footer on any public page
- **THEN** the footer shows "Kastify" and working social links
- **AND** contains no "próximamente" placeholder text

### Requirement: Navigation labels are localized

The system SHALL provide navbar and footer labels in both supported locales (es/en) with identical keys, respecting the active locale.

#### Scenario: Switch locale changes nav labels

- **WHEN** a visitor switches the locale to English
- **THEN** navbar and footer labels are displayed in English
