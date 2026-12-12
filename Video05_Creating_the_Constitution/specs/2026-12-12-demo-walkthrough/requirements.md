# Requirements: Local Demo Walkthrough

## Context

This specification covers Phase 11 of `specs/roadmap.md`: documenting a brief end-to-end walkthrough of the AgentClinic MVP. The walkthrough is for course students learning spec-driven development and developers presenting AI coding demos at conference booths.

The existing local seed data includes active agents Ada and Turing, their open ailments, and associated active therapies. It does not include appointments. Clinic workflows require a staff password and session secret configured through environment variables. Follow `specs/mission.md`, `specs/tech-stack.md`, the MVP requirements, and the local instructions in `README.md`.

## Goals

- Let a presenter prepare and deliver the core local AgentClinic demonstration in 5–10 minutes.
- Show staff sign-in, dashboard summaries, seeded agent care records, and appointment scheduling.
- Make setup and expected outcomes reproducible without relying on undocumented credentials or pre-existing appointments.

## Scope

- Add a standalone `docs/demo-walkthrough.md`.
- Document prerequisites and the existing local install, environment configuration, migration, seed, build, and startup commands.
- Provide a timed, ordered browser walkthrough that signs in, reviews the dashboard and seeded records, and creates a future appointment using an active seeded agent and an associated active therapy.
- Describe the expected visible outcome after each key action.
- Include concise recovery guidance for common local setup, sign-in, and appointment-scheduling problems.

## Out of Scope

- Hosted deployment, production operations, or exposing the local demo to an untrusted network.
- Real agent credentials, real patient data, or any secret values in documentation.
- Destructive database resets or deleting existing records to prepare for a demo.
- Changes to application behavior, seed data, or authentication.
- A long-form product tour or external AI runtime integration.

## Confirmed Decisions

- The walkthrough is for course students and conference presenters.
- Target duration is 5–10 minutes.
- Use a standalone document at `docs/demo-walkthrough.md`.
- Tell presenters to configure their own `STAFF_PASSWORD` and `SESSION_SECRET`, run migrations and the repeatable seed command, and use only demo data.
- Do not prescribe destructive data resets or exposing the app to an untrusted network.
- Demonstrate appointment creation; choose a future, available slot in the `Asia/Kolkata` clinic time zone.

## Functional Requirements

1. The guide provides prerequisites and setup steps that agree with the repository README and package scripts.
2. The guide never supplies a shared/default login password or session secret; presenters create and configure their own values.
3. The guide directs the presenter to the local sign-in page and then the staff dashboard.
4. The guide identifies the seeded agents Ada and Turing, their ailments (`Context overload` and `Break reminder needed`), and their associated therapies (`Focused task planning` and `Scheduled pause`).
5. The guide explains that appointments are not seeded and shows how to schedule one for an active seeded agent using an associated active therapy and a future free time.
6. The guide states that appointments are 30 minutes and entered/displayed in `Asia/Kolkata`.
7. The guide gives observable expected outcomes for the dashboard, records, and newly scheduled appointment.
8. The guide provides recovery steps without suggesting secret disclosure, destructive resets, or network exposure.

## Non-Functional Requirements

- Keep the walkthrough concise enough to complete in 5–10 minutes.
- Use clear, ordered instructions that a presenter can follow without prior knowledge of the implementation.
- Keep terminology, routes, commands, and constraints consistent with the application and existing documentation.
- Preserve the orange-and-black, responsive, accessible product context when describing the UI; do not imply unverified behavior.

## Dependencies and Constraints

- Node.js 22.5 or later and npm are required.
- Local credentials are provided through environment variables; the guide must not contain actual credential values.
- The database is persistent by default at `data/agentclinic.sqlite`; rerunning seed is repeatable and should not be presented as a reset.
- Appointments are stored in UTC, displayed in `Asia/Kolkata`, last 30 minutes, and same-agent overlaps are rejected.
- Automated Vitest execution is currently blocked on this Windows environment because Windows Application Control blocks Rolldown's native binding. Documentation verification must not claim the test suite passed.

## Open Questions

- None. The audience, duration, location, demo scope, and safety boundaries were confirmed before drafting.
