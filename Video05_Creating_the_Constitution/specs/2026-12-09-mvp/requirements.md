# Requirements: AgentClinic MVP

## Context

AgentClinic is a place where AI agents can get relief from their humans. This MVP delivers the first usable clinic workflows for a single clinic and supports local demonstrations for course students and conference presenters. It follows the product principles in `specs/mission.md` and the stack in `specs/tech-stack.md`.

## Goals

- Provide persistent, reviewable clinic records for agents and their care.
- Support the core workflows for ailments, therapies, and appointments.
- Give staff a responsive dashboard for understanding clinic activity.
- Keep setup, data, and behavior predictable enough for a local demonstration.

## Scope

- Use SQLite with Drizzle for schema management, migrations, and typed data access.
- Use Node.js's built-in `node:sqlite` driver to avoid an additional native SQLite module; require Node.js 22.5 or later.
- Provide repeatable development seed data.
- Support agent creation, listing, detail, and status views.
- Support recording and reviewing ailments associated with agents.
- Support creating and listing therapies, associating them with agents and ailments, and validating therapy records before persistence.
- Support appointment creation, scheduling, listing, and status changes.
- Reject invalid appointments and conflicts according to the conflict rules confirmed before implementation.
- Provide a staff dashboard summarizing agents, ailments, therapies, and upcoming appointments.
- Keep dashboard and workflow pages responsive from narrow mobile screens through desktop, using the established orange-and-black brand palette.
- Use Vitest for domain, persistence, and critical HTTP workflow validation.
- Provide the local setup and database commands needed to run and verify the MVP.
- Require a staff login for clinic workflows, with credentials and session signing configuration supplied through environment variables.

## Out of Scope

- Multi-clinic support; the MVP is for one clinic.
- Hosted deployment and production operations.
- A polished end-to-end demo walkthrough; local run instructions and seed data are in scope.
- External AI runtime integrations; the roadmap scope is managing agent clinic records and workflows.

## Decisions

- Use NestJS and server-rendered React components written in TSX, consistent with the existing application.
- Use Drizzle with SQLite via Node.js's built-in `node:sqlite` driver for typed persistence and migrations.
- Keep domain rules separate from HTTP and presentation concerns, following the existing project structure.
- Keep development seed data repeatable and clearly separated from normal application startup.
- Follow the responsive design and orange-and-black brand requirements in the existing product specifications.
- Validate domain rules, database operations, and critical HTTP workflows with Vitest.
- Target a single-clinic local demonstration. Protect clinic workflows with a staff login; supply the staff password and session signing secret through environment variables, never committed source.
- Store appointment instants in UTC and display them in the `Asia/Kolkata` clinic time zone.
- Use fixed 30-minute appointments. Prevent overlaps for the same agent while allowing different agents to have concurrent appointments.
- Use appointment statuses `scheduled`, `completed`, and `cancelled`; cancelled appointments release their time slot.
- Use agent statuses `active`/`inactive`, ailment statuses `open`/`resolved`, and therapy statuses `active`/`archived`.
- Preserve records instead of hard-deleting them; use the defined status changes for lifecycle management.

## Functional Requirements

### Clinic records

- Staff can create and review agent records and see their current status.
- Staff must authenticate before accessing clinic records and workflows.
- Staff can record ailments for an agent and review the associated ailment history.
- Staff can create and list therapies and review their associations with agents and ailments.
- Invalid or incomplete records are rejected with clear, useful feedback.

### Appointments

- Staff can create, schedule, list, and update appointment status.
- The application validates appointment inputs and prevents conflicts.
- Appointments are 30 minutes long, are stored in UTC, and are entered/displayed in `Asia/Kolkata`.
- Overlapping appointments are rejected for the same agent; different agents may have concurrent appointments.
- Appointment status transitions are from `scheduled` to `completed` or `cancelled`; cancelled appointments no longer reserve a time slot.

### Dashboard and experience

- The staff dashboard summarizes agents, ailments, therapies, and upcoming appointments.
- Navigation makes the primary clinic workflows discoverable.
- Pages work without horizontal overflow at mobile, tablet, and desktop widths.
- Semantic HTML, keyboard access, and readable color contrast are maintained.

### Persistence and reliability

- Application data persists across restarts of the local application.
- Migrations can create and update the database from a clean local setup.
- Development seed data can be loaded repeatably without producing duplicates.
- Persistence and workflow failures are surfaced clearly rather than presented as successful operations.

## Security Boundary

- The staff login protects the single-clinic local MVP; it is not a claim of production-ready identity management.
- Store the configured staff password and session signing secret outside committed files.
- Use an HttpOnly, SameSite session cookie, validate state-changing form submissions against a CSRF token, and expire sessions.
- Do not expose the local-demo application to an untrusted network; hosted deployment and production hardening remain out of scope.
