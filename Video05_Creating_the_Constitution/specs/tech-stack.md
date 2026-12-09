# Technology Stack

## Core choices

- Server-side language: TypeScript
- Runtime: Node.js
- Recommended server-side framework: NestJS, for its modular TypeScript architecture and built-in support for structuring validation, routing, and dependency injection.
- Persistence: SQLite
- Interface: Server-rendered HTML with React components written in TSX
- Browser support: Modern evergreen browsers

## Application structure

- Organize NestJS features by domain: agents, ailments, therapies, appointments, and staff dashboard.
- Use typed DTOs and framework validation for incoming requests.
- Use a small, typed persistence layer for SQLite access.
- Keep application configuration outside committed source files.
- Separate domain rules from request and presentation concerns.

## Quality expectations

- Use automated tests for domain rules and critical workflows.
- Use migrations and seed data for reproducible local database setup.
- Handle validation and persistence errors clearly.
- Keep dependencies minimal and use established NestJS patterns.
- Ensure the TypeScript build and primary workflows can run locally.
