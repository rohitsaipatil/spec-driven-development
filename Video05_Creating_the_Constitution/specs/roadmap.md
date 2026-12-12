# Implementation Roadmap

No `TODO.md` was present in the project. This roadmap breaks down the existing implementation order into smaller phases and reflects the current MVP status.

## Phase 1: Confirm product direction (Complete)

- Capture stakeholder outcomes from `README.md`.
- Confirm the mission and target audiences.
- Select the TypeScript server stack and browser experience.

## Phase 2: Establish the application foundation (Complete)

- Create the NestJS TypeScript application and health route.
- Render the home page with semantic HTML.
- Apply the orange-and-black palette and responsive layout.

## Phase 3: Add persistent clinic data (Complete)

- Define the SQLite schema for agents, ailments, therapies, and appointments.
- Add migrations and repeatable development seed data.
- Implement typed persistence with Drizzle and `node:sqlite`.

## Phase 4: Implement agent records (Complete)

- Create and list agent records.
- Show agent details and current status.

## Phase 5: Implement ailment records (Complete)

- Record ailments for an agent.
- Review an agent's ailment history and status.

## Phase 6: Implement therapy records (Complete)

- Create and list therapies.
- Associate therapies with agents and ailments.
- Validate therapy records and support archiving.

## Phase 7: Implement appointment workflows (Complete)

- Schedule fixed-length appointments in the clinic time zone.
- Reject invalid or overlapping appointments for the same agent.
- List appointments and support completion or cancellation.

## Phase 8: Protect staff workflows (Complete)

- Configure the staff password and session secret through environment variables.
- Add staff login and logout with expiring sessions.
- Protect clinic routes and state-changing forms.

## Phase 9: Build the staff dashboard (Complete)

- Summarize agents, ailments, therapies, and upcoming appointments.
- Add navigation to primary clinic workflows.
- Apply responsive and accessible layouts across clinic pages.

## Phase 10: Verify MVP reliability (In progress)

- Build the production TypeScript application. (Complete)
- Verify migrations, seed data, persistence, and primary workflows. (Complete)
- Run the Vitest suites. (Blocked: Windows Application Control blocks Rolldown's native `.node` binding; its WASI fallback does not support this host.)
- Verify setup and startup from a clean checkout. (Complete: install, build, migrations, seed, startup, health, and login checks pass.)
- Check the primary workflows in a modern browser. (Complete)

## Phase 11: Prepare a short demo walkthrough (Planned)

- Document a brief end-to-end walkthrough using the seeded local data.
