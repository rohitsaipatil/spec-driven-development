# Validation: AgentClinic MVP

The MVP is ready to merge when all applicable checks below pass:

## Build and setup

1. The TypeScript production build completes successfully.
2. The documented Node.js 22.5+ local setup, environment configuration, database initialization, migration, seed, and start commands work from a clean checkout.
3. Migrations create the database schema from an empty SQLite database and can be reapplied without corrupting existing data.
4. Development seed data can be loaded repeatedly without duplicate records.
5. Clinic pages and state-changing workflows require a valid staff session; login and logout work as documented.
6. Session cookies are HttpOnly and SameSite, expire as configured, and invalid CSRF tokens are rejected for state-changing forms.

## Clinic workflows

7. Agents can be created, listed, viewed in detail, and reviewed by active/inactive status.
8. Ailments can be recorded for an agent and reviewed with the correct association and open/resolved status.
9. Therapies can be created and listed, associated with agents and ailments, and invalid therapy data is rejected; archived therapies cannot be selected for new appointments.
10. Appointments are 30 minutes, stored in UTC, and displayed in `Asia/Kolkata`.
11. Appointments can be created, listed, and transitioned from scheduled to completed or cancelled.
12. Automated tests verify invalid and overlapping appointments for the same agent are rejected, different agents may have concurrent appointments, and cancellation releases the slot.
13. Persistence tests verify records and associations survive application/database access cycles, and records are not hard-deleted.
14. Validation and persistence errors produce clear failure responses and are not reported as successful operations.

## Dashboard and accessibility

15. The staff dashboard summarizes agents, ailments, therapies, and upcoming appointments using persisted data.
16. Navigation reaches the primary workflows and the pages use semantic, keyboard-accessible controls.
17. The dashboard and primary workflows remain readable and have no horizontal overflow at 320px, 768px, and 1280px viewport widths.
18. The interface follows the established orange-and-black palette and maintains readable contrast.

## Automated and manual verification

19. `npm test` runs the Vitest suites successfully, covering domain rules, database operations, authentication boundaries, and critical HTTP workflows.
20. The application starts locally and the primary dashboard and clinic workflows are verified in a modern browser.
21. Appointment, lifecycle, authentication, and access-boundary behavior matches the decisions recorded in `requirements.md`.
