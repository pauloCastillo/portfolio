# Spec Delta

## Purpose

Página `/cv` orientada al recruiter: trayectoria y skills servidas desde la API con render condicional cuando la BD está vacía, más descarga del CV en PDF y enlaces profesionales.

## ADDED Requirements

### Requirement: CV page renders experience from the API

The system SHALL render `/cv` with the published experience records from the API (role, company, dates, description), ordered from most recent to oldest.

#### Scenario: Experience data exists

- **WHEN** the experience API returns published records
- **THEN** `/cv` displays them as a timeline ordered with the most recent first

#### Scenario: Experience database is empty

- **WHEN** the experience API returns an empty list
- **THEN** `/cv` renders without any experience section or placeholder text
- **AND** the rest of the page (profile, skills, PDF download) remains available

### Requirement: CV page offers PDF download

The system SHALL provide a prominent "Descargar CV" button on `/cv` that downloads the static CV PDF file served from the public assets.

#### Scenario: Download CV PDF

- **WHEN** a recruiter clicks the download button on `/cv`
- **THEN** the browser downloads the CV PDF file

### Requirement: CV page shows skills and professional links

The system SHALL display the skills section on `/cv` (API-driven with static fallback, same rule as the home) and visible links to the owner's GitHub and LinkedIn profiles.

#### Scenario: Recruiter scans skills and links

- **WHEN** a recruiter opens `/cv`
- **THEN** the skills section is rendered
- **AND** GitHub and LinkedIn links are visible and functional

### Requirement: CV page is reachable from navigation and sitemap

The system SHALL link `/cv` from the navbar on every public page, include it in the sitemap as an absolute URL from `NEXT_PUBLIC_BASE_URL` without fragments, and provide its copy in both locales.

#### Scenario: Sitemap and navbar expose the CV page

- **WHEN** the sitemap is generated and a visitor loads any public page
- **THEN** the sitemap contains an absolute `/cv` URL without fragments
- **AND** the navbar shows a CV link
