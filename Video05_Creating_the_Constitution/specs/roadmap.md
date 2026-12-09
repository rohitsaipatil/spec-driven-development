# Implementation Roadmap

## Phase 1: Establish the foundation (Complete)

- Confirm the TypeScript build and local scripts.
- Create the NestJS application entry point.
- Add a basic health route.
- Add Vitest tests for the home page and health response.
- Make the home page responsive from mobile through desktop widths.
- Apply orange and black brand colors to the home page.
- Document local setup and run commands.

## Phase 2: Build core clinic workflows (Complete)

- Add SQLite initialization and configuration.
- Define the initial agent, ailment, therapy, and appointment data model.
- Add migrations and development seed data.
- Create a small typed data-access layer.
- Add agent creation, listing, detail, and status views.
- Support recording and reviewing ailments.
- Add therapy creation and listing, associate therapies with agents and ailments, and validate therapy records before persistence.
- Add appointment creation, scheduling, listing, and status changes.
- Prevent invalid or conflicting appointments.

## Phase 3: Build the staff dashboard (Complete)

- Summarize agents, ailments, therapies, and upcoming appointments.
- Use clear navigation and a consistent layout.
- Ensure dashboard layouts and workflows respond cleanly from mobile through desktop widths.
- Apply the orange-and-black brand palette consistently.
- Add accessible dashboard styles.

## Phase 4: Verify reliability

- Use Vitest to test domain rules, database operations, and main HTTP workflows.
- Improve validation and error states.
- Verify the build and primary workflows in a modern browser.

## Phase 5: Prepare demos and learning material

- Add repeatable seed data.
- Document a short end-to-end demonstration.
- Verify quick setup and predictable startup.
