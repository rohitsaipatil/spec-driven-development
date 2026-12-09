# Implementation Roadmap

## Phase 1: Establish the foundation (Complete)

- Confirm the TypeScript build and local scripts.
- Create the NestJS application entry point.
- Add a basic health route.
- Add Vitest tests for the home page and health response.
- Make the home page responsive from mobile through desktop widths.
- Document local setup and run commands.

## Phase 2: Establish SQLite persistence

- Add SQLite initialization and configuration.
- Define the initial agent, ailment, therapy, and appointment data model.
- Add migrations and development seed data.
- Create a small typed data-access layer.

## Phase 3: Manage agents and ailments

- Add agent creation and listing.
- Add an agent detail view.
- Support recording and reviewing ailments.

## Phase 4: Manage therapies

- Add therapy creation and listing.
- Associate therapies with agents and ailments.
- Validate therapy records before persistence.

## Phase 5: Add appointment booking

- Add appointment creation and scheduling.
- Prevent invalid or conflicting appointments.
- Add appointment listing and status changes.

## Phase 6: Build the staff dashboard

- Summarize agents, ailments, therapies, and upcoming appointments.
- Use clear navigation and a consistent layout.
- Ensure dashboard layouts and workflows respond cleanly from mobile through desktop widths.
- Add accessible dashboard styles.

## Phase 7: Verify reliability

- Use Vitest to test domain rules, database operations, and main HTTP workflows.
- Improve validation and error states.
- Verify the build and primary workflows in a modern browser.

## Phase 8: Prepare demos and learning material

- Add repeatable seed data.
- Document a short end-to-end demonstration.
- Verify quick setup and predictable startup.
