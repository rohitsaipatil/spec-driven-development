# Requirements: Establish the Foundation

## Context

This is the first implementation phase in the AgentClinic roadmap. The project is intended to provide a reliable, approachable service for AI agents, using server-side TypeScript and the recommended NestJS framework. This phase establishes a runnable application foundation for later feature work.

## Scope

- Preserve a working TypeScript build.
- Establish the standard NestJS application structure with minimal dependencies.
- Provide an application entry point and a basic health route.
- Provide a minimal server-rendered AgentClinic home page at `/`, implemented as a React TSX component inside a reusable main layout.
- Make the home page layout responsive from narrow mobile screens through desktop.
- Use orange and black as the home page's primary brand colors, maintaining readable contrast.
- Compose the layout from distinct header, main-content, and footer subcomponents, each implemented in its own file.
- Provide a CSS stylesheet as a static asset and link it from the rendered HTML document.
- Add Vitest controller and HTTP integration tests for the home page, health route, and static stylesheet.
- Document local setup, build, start, and route-check steps.

## Out of Scope

- Agent, ailment, therapy, or appointment workflows
- SQLite schema, persistence, migrations, or seed data
- Staff dashboard and polished user interface
- Interactive home-page features or custom visual-design dependencies
- Authentication, authorization, or deployment configuration

## Decisions

- Use server-side TypeScript with NestJS, consistent with `specs/tech-stack.md`.
- Follow the standard NestJS project structure and add only dependencies needed for this foundation.
- Keep health checking independent of clinic domain data and persistence.
- Render a simple, accessible React TSX home page at `/` that names AgentClinic and briefly explains its purpose.
- Use fluid sizing and appropriate CSS breakpoints so page content fits mobile, tablet, and desktop viewports without horizontal overflow.
- Use the orange-and-black brand palette for the home page and ensure text remains readable against its background.
- Use a reusable layout with distinct header, main-content, and footer subcomponents in separate files: `site-header.tsx`, `main-content.tsx`, and `site-footer.tsx`.
- Serve and link the stylesheet without requiring client-side JavaScript.
- Use Vitest via `npm test` to validate home-page markup, HTTP responses, and static stylesheet delivery.
- Keep the home page informational; it does not introduce clinic workflows or persistent data.
- Favor small, verifiable changes that prepare for subsequent roadmap phases.

## Audience and Product Context

The foundation should be simple to set up and run for course students learning spec-driven development and developers presenting AI coding demos. It should also support the engineering goal of a reliable, maintainable application.
