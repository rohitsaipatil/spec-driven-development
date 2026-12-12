# Validation: Local Demo Walkthrough

The Phase 11 deliverable is ready to merge when all applicable checks pass:

## Documentation and setup

1. `docs/demo-walkthrough.md` exists as a standalone, readable guide.
2. Prerequisites, environment variables, npm commands, and routes match `README.md` and `package.json`.
3. The guide requires the presenter to configure their own staff password and session secret and contains no secret values.
4. The guide does not instruct users to delete/reset persistent data or expose the local application to an untrusted network.
5. Migration and seed instructions are accurate, and the guide does not imply that seeding creates appointments or resets existing records.

## Walkthrough behavior

6. A presenter can complete the guide in 5–10 minutes from a local setup.
7. The sign-in and dashboard steps work with configured local credentials.
8. The guide's seeded examples match the implementation: Ada and Turing; `Context overload` and `Break reminder needed`; `Focused task planning` and `Scheduled pause`.
9. The guide schedules a new appointment for an active seeded agent, uses an associated active therapy, and selects a future available time in `Asia/Kolkata`.
10. The guide accurately states the 30-minute duration and identifies the appointment as visible in the dashboard's upcoming appointments.
11. Each major action includes a visible result the presenter can use to confirm progress.

## Recovery and review

12. Recovery guidance covers configuration/server startup, sign-in, seed data, and appointment conflict problems without destructive or unsafe workarounds.
13. All routes, commands, field labels, and expected outcomes are checked against the current README and application.
14. `git diff --check` passes. No application build or automated test run is required for this documentation-only deliverable unless a documentation test is added or an existing check directly covers it.

## Known environment limitation

The repository's Vitest command currently cannot start on this Windows environment because Windows Application Control blocks Rolldown's native binding. Do not report the Vitest suites as passing based on this documentation work.
