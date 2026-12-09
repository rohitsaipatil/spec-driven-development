# AgentClinic

## Input from stakeholders

- Mary in engineering wants a reliable site with a popular stack based on TypeScript, giving agents and staff a dashboard for easy access.
- Susan in product has a set of features about agents and their ailments, therapies, and booking appointments.
- Steve in marketing wants an attractive site that works well with a modern browser.

## Local Development

### Prerequisites

- Node.js 20 or later
- npm

### Install, build, test, and start

From this directory, install dependencies and build the server:

```sh
npm install
npm run build
npm test
npm start
```

`npm test` runs the validation suite with Vitest.

The server listens on port `3000` by default. Set the `PORT` environment variable to use a different port.

### Verify the application

- Open `http://localhost:3000/` for the AgentClinic home page.
- The home page loads its stylesheet from `http://localhost:3000/styles.css`.
- Open `http://localhost:3000/health` to confirm the server is responding; it returns `{"status":"ok"}`.
