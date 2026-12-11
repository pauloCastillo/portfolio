# Spec Delta

## Purpose

Página comercial `/servicios` que presenta la oferta de desarrollo freelance con entregables claros, sin precios públicos, y canaliza el interés hacia el formulario de contacto con el tipo de servicio preseleccionado.

## ADDED Requirements

### Requirement: Services page lists offerings without public prices

The system SHALL render `/servicios` listing each service with its name, description and deliverables, and SHALL NOT display prices, rates or pricing ranges anywhere on the page.

#### Scenario: Visit services page

- **WHEN** a visitor opens `/servicios`
- **THEN** each service shows name, description and deliverables
- **AND** no price, hourly rate or pricing range is displayed

### Requirement: Budget CTA opens the contact form with service preselected

The system SHALL provide a "Presupuesto a medida" CTA on `/servicios` that navigates to the contact form with the corresponding service type preselected.

#### Scenario: CTA preselects service type

- **WHEN** a visitor clicks "Presupuesto a medida" on the services page
- **THEN** the contact form becomes visible
- **AND** its service-type field is preselected with the chosen service

### Requirement: Contact form is present on the services page

The system SHALL render the public contact form within `/servicios` so a prospect can submit an inquiry without leaving the page.

#### Scenario: Submit inquiry from services page

- **WHEN** a prospect fills the form on `/servicios` and submits valid data
- **THEN** the form confirms successful submission and the message is stored

### Requirement: Services page is localized and SEO-addressable

The system SHALL provide `/servicios` copy in both locales with identical i18n keys and SHALL include the route in the sitemap using `NEXT_PUBLIC_BASE_URL` without fragment URLs.

#### Scenario: Sitemap includes services route

- **WHEN** the sitemap is generated
- **THEN** it contains an absolute URL for `/servicios` built from `NEXT_PUBLIC_BASE_URL`
- **AND** no URL contains a `#` fragment

### Requirement: Services page reachable from global navigation

The system SHALL make the services page reachable with one click from every public page via the navbar.

#### Scenario: Open services from blog

- **WHEN** a visitor on `/blog` clicks "Servicios" in the navbar
- **THEN** the browser navigates to `/servicios`
