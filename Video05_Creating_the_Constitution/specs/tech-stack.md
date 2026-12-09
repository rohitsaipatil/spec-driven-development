# Technology Stack

## Core choices

- Server-side language: TypeScript
- Runtime: Node.js
- Recommended server-side framework: NestJS, for its modular TypeScript architecture and built-in support for structuring validation, routing, and dependency injection.
- Persistence: SQLite through Drizzle ORM and Node.js's built-in `node:sqlite` driver. This requires Node.js 22.5 or later.
- Interface: Server-rendered HTML with React components written in TSX
- Browser support: Modern evergreen browsers

## Application structure

- Organize NestJS features by domain: agents, ailments, therapies, appointments, and staff dashboard.
- Use typed DTOs and framework validation for incoming requests.
- Use Drizzle and a small, typed persistence layer for SQLite access; avoid an additional native SQLite module.
- Build responsive interfaces from narrow mobile screens through desktop with fluid sizing and content-driven breakpoints; avoid horizontal overflow.
- Apply the orange-and-black brand palette consistently and maintain accessible text contrast.
- Keep application configuration outside committed source files.
- Separate domain rules from request and presentation concerns.

## Quality expectations

- Use Vitest for validation tests covering domain rules and critical workflows.
- Run the test suite with `npm test` (`vitest run`).
- Use migrations and seed data for reproducible local database setup.
- Handle validation and persistence errors clearly.
- Keep dependencies minimal and use established NestJS patterns.
- Ensure the TypeScript build and primary workflows can run locally.
