# Plan: Establish the Foundation

## Task Group 1: Confirm the TypeScript Build

1. Review the existing package scripts and TypeScript configuration.
2. Ensure the build command produces the server application output.
3. Keep the existing TypeScript build workflow usable.

## Task Group 2: Create the NestJS Application

1. Establish the standard NestJS project structure with minimal dependencies.
2. Add the server-side TypeScript application entry point.
3. Keep the application structure ready for later domain modules without implementing them in this phase.

## Task Group 3: Add a Health Route

1. Add a basic health endpoint to confirm the server is responding.
2. Return a successful HTTP response for a healthy running application.

## Task Group 4: Add a Minimal AgentClinic Home Page

1. Add a reusable main layout component and implement its header, main-content, and footer subcomponents in separate files (`site-header.tsx`, `main-content.tsx`, and `site-footer.tsx`).
2. Render the AgentClinic home page within the layout, with its name and a short description of its purpose.
3. Add a CSS file for the layout and home page, serve it as a static asset, and link it from the rendered document.
4. Keep the page accessible and simple, without adding clinic workflows or visual-design dependencies.

## Task Group 5: Document Local Setup

1. Document prerequisites and dependency installation.
2. Document the commands to build and start the application locally.
3. Document how to verify the health and home-page routes.
