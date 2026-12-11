# Spec Delta

## Purpose

Define la home como vitrina de audiencia dual optimizada al cliente freelance: propuesta de valor y CTAs claros hacia servicios y CV, con secciones de contenido social ocultas cuando no hay datos reales.

## ADDED Requirements

### Requirement: Hero targets freelance clients with dual CTA

The system SHALL present a hero on `/` with a value proposition for potential freelance clients and a primary CTA leading to the services section/page and a secondary CTA leading to the CV page.

#### Scenario: Primary CTA points to services

- **WHEN** a visitor loads `/`
- **THEN** the hero shows a primary CTA that navigates to the services page (or its section)
- **AND** shows a secondary CTA that navigates to `/cv`

### Requirement: Home section order balances both audiences

The system SHALL order the home sections as: hero, services summary, featured case/projects, work process, about, blog, contact — so a client sees the commercial offer early while a recruiter can reach the CV and trajectory from the hero and navbar.

#### Scenario: Commercial content appears before blog

- **WHEN** a visitor scrolls the home page from top to bottom
- **THEN** the services summary and projects sections appear before the blog section
- **AND** a contact section appears at the end

### Requirement: Empty social-proof sections are hidden

The system SHALL NOT render testimonial, project-metrics or additional-projects sections when their backing API collections are empty, and SHALL render them as soon as data exists.

#### Scenario: No testimonials in database

- **WHEN** the testimonials API returns an empty list
- **THEN** no testimonial section (including "coming soon" placeholders) is rendered on the home

#### Scenario: Testimonials added later appear without code changes

- **WHEN** an admin creates a published testimonial and a visitor loads `/`
- **THEN** the testimonial section renders with the stored data

### Requirement: Skills section prefers API data with hardcoded fallback

The system SHALL render the tech-stack section from the skills API when it returns data, falling back to the built-in static stack list when the collection is empty.

#### Scenario: Empty skills database shows static stack

- **WHEN** the skills API returns an empty list
- **THEN** the tech-stack section displays the built-in static list of technologies

#### Scenario: API skills take precedence

- **WHEN** the skills API returns published skills
- **THEN** the tech-stack section displays only the API-provided skills

### Requirement: Numeric claims on the home must be data-derived

The system SHALL NOT display fixed, unverifiable numbers (such as years of experience or project counts hardcoded in the source); any numeric statistic shown SHALL be computed from real data sources such as published projects or experience records, or omitted.

#### Scenario: No hardcoded project count

- **WHEN** the published-projects API returns one project
- **THEN** any project-count statistic shown equals the real count (or no statistic is displayed)
- **AND** no fixed claim such as "10+ projects" appears in the home copy

### Requirement: Home content is available in both locales

The system SHALL provide all home copy in es/en with identical i18n keys, and the home SHALL render the active locale.

#### Scenario: English locale renders translated home copy

- **WHEN** a visitor with English locale loads `/`
- **THEN** hero, services and about copy render in English
