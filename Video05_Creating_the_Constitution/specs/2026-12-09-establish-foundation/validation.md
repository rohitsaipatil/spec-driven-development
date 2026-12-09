# Validation: Establish the Foundation

The phase is ready to merge when all of the following are true:

1. The TypeScript production build completes successfully.
2. The documented local start command starts the NestJS application without errors.
3. The health route returns a successful HTTP response while the application is running.
4. The `/` route returns a successful HTML response with an AgentClinic page title, visible heading, and short purpose description.
5. The rendered page includes semantic header, main, and footer regions.
6. Header, main-content, and footer components are each implemented in their own source file.
7. The HTML links to the stylesheet, and requesting the stylesheet returns CSS successfully.
8. The home page is readable and accessible without requiring client-side interaction.
9. At 320px, 768px, and 1280px viewport widths, the home page remains readable and has no horizontal overflow.
10. The page uses orange and black brand colors, with readable text contrast against its backgrounds.
11. `npm test` runs the Vitest suites successfully, including controller checks and HTTP integration checks for the home page, health route, and stylesheet.
12. The documented setup, build, start, test, and route-check commands match the verified workflow.
13. No agent, ailment, therapy, appointment, or persistence behavior has been introduced ahead of its roadmap phase.
