# Spec Delta

## Purpose

Listado público `/projects` que exhibe los proyectos publicados desde el feed existente, escalable desde un único proyecto sin dejar huecos ni promesas vacías.

## ADDED Requirements

### Requirement: Projects index lists published projects

The system SHALL render `/projects` as an index of cards built from the published-projects feed, showing for each project at least title, description, image (when available) and its available links.

#### Scenario: Published projects exist

- **WHEN** the published-projects API returns projects
- **THEN** `/projects` renders one card per project with its title, description and links

#### Scenario: Draft projects never appear

- **WHEN** a project exists with `published: false`
- **THEN** it does not appear on `/projects`

### Requirement: Projects index degrades gracefully with a single project

The system SHALL render the index as a responsive grid that remains visually balanced with exactly one project, showing the single project as a featured card together with a discreet note that more projects are on the way — without empty slots or "coming soon" placeholder cards.

#### Scenario: Only one published project

- **WHEN** the published-projects API returns exactly one project
- **THEN** the page shows that project as a single featured card
- **AND** shows one discreet "more projects soon" note instead of empty grid cells

### Requirement: Projects index is reachable and localized

The system SHALL link `/projects` from the navbar on every public page, include it in the sitemap as an absolute URL from `NEXT_PUBLIC_BASE_URL` without fragments, and provide its copy in both locales.

#### Scenario: Navbar and sitemap expose the index

- **WHEN** a visitor loads any public page and the sitemap is generated
- **THEN** the navbar shows a Proyectos link and the sitemap contains an absolute `/projects` URL without fragments

### Requirement: Existing case study pages remain reachable from the index

The system SHALL keep published case-study pages (such as `/projects/supermoxie`) accessible, and the home featured-case section SHALL continue to link to the flagship case study.

#### Scenario: Reach SuperMoxie case study

- **WHEN** a visitor opens `/projects/supermoxie`
- **THEN** the case study renders as before
- **AND** the home featured-case section links to it
