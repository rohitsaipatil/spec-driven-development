# Plan: AgentClinic MVP

## Phase 1: Confirm the MVP contracts (Complete)

- [x] Define the initial agent, ailment, therapy, and appointment fields and their relationships.
- [x] Resolve appointment behavior, record lifecycles, and staff access boundaries in `requirements.md`.

## Phase 2: Establish SQLite persistence (Complete)

- [x] Add Drizzle and configure SQLite for local development.
- [x] Define the initial schema and create versioned migrations.
- [x] Add repeatable development seed data and documented database commands.
- [x] Implement a small typed data-access layer and focused database tests.

## Phase 3: Implement clinic workflows (Complete)

- [x] Add agent creation, listing, detail, and status workflows.
- [x] Add ailment recording and review, associated with agents.
- [x] Add therapy creation and listing, including agent/ailment associations and input validation.
- [x] Add appointment creation, scheduling, listing, and status changes.
- [x] Add domain validation that rejects invalid and conflicting appointments.
- [x] Add focused Vitest coverage for domain rules and persistence behavior as each workflow is implemented.

## Phase 4: Build the staff dashboard (Complete)

- [x] Add a staff-facing summary of agents, ailments, therapies, and upcoming appointments.
- [x] Add clear navigation to the clinic workflows using the existing server-rendered TSX approach.
- [x] Apply the established responsive layout, orange-and-black palette, and accessible styles.
- [x] Add HTTP-level tests for the dashboard and its primary workflows.

## Phase 5: Verify the MVP (In progress)

- [x] Run the TypeScript production build.
- [ ] Run the Vitest suites. `npm test` cannot load Rolldown's Windows native binding because Windows Application Control blocks the `.node` file; the WASI fallback does not support this host.
- [x] Verify migrations, seed data, persistence, and primary workflows against local SQLite.
- [x] Check the dashboard and workflows in a modern browser at mobile, tablet, and desktop widths.
- [x] Verify local setup and startup from a clean checkout: install, build, migrate, seed, start, health, and login checks pass.
