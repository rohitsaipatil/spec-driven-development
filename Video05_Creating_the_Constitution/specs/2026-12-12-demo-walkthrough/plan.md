# Plan: Local Demo Walkthrough

## Task Group 1: Verify the demo path

1. Confirm the local setup commands and environment requirements against `README.md` and `package.json`.
2. Confirm dashboard navigation, seeded record names, and appointment form requirements against the current application.
3. Identify the expected results and safe recovery steps without assuming a seeded appointment or clean database.

## Task Group 2: Document local preparation

1. Add prerequisites and the existing install, credential configuration, build, migration, seed, and startup commands to `docs/demo-walkthrough.md`.
2. Explain local-only use and instruct presenters to use their own environment variables and demo records.
3. Avoid secret literals, destructive resets, and exposing the service to untrusted networks.

## Task Group 3: Write the timed walkthrough

1. Add an ordered 5–10 minute sequence for signing in and reviewing the dashboard.
2. Show how to review Ada and Turing, their seeded ailments, and their associated therapies.
3. Demonstrate scheduling a 30-minute appointment for an active seeded agent with an associated active therapy at a future available `Asia/Kolkata` time.
4. State the expected visible result after each step.

## Task Group 4: Add recovery guidance and verify

1. Document safe checks for missing configuration, unavailable server, sign-in failure, missing seed records, and an appointment conflict.
2. Review every command, route, seeded name, and scheduling rule against the source documentation and implementation.
3. Confirm the complete guide can be followed from local setup in 5–10 minutes without requiring existing appointment data.
