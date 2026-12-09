# AgentClinic

## Input from stakeholders

- Mary in engineering wants a reliable site with a popular stack based on TypeScript, giving agents and staff a dashboard for easy access.
- Susan in product has a set of features about agents and their ailments, therapies, and booking appointments.
- Steve in marketing wants an attractive site that works well with a modern browser.

## Local Development

### Prerequisites

- Node.js 22.5 or later
- npm

### Install, configure, build, and start

From this directory, install dependencies, configure the local staff login, and build the server. In PowerShell:

```powershell
npm.cmd install
$env:STAFF_PASSWORD = Read-Host "Choose a local staff password (at least 12 characters)"
$env:SESSION_SECRET = (node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('hex'))")
npm.cmd run build
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd test
npm.cmd start
```

Keep the password and generated session secret in the current shell or another environment-variable store; do not commit them. The application requires both values at startup. Staff sessions expire after eight hours. The login is intended for a trusted local demo, not an untrusted network.

`npm.cmd test` runs the validation suite with Vitest. `npm.cmd run db:generate` creates a migration from schema changes. The application applies committed migrations on startup; `db:migrate` can also be run explicitly.

SQLite data is stored in `data/agentclinic.sqlite` by default. Set `DATABASE_FILE` to use another path.

The server listens on port `3000` by default. Set the `PORT` environment variable to use a different port.

### Verify the application

- Open `http://localhost:3000/` for the AgentClinic home page.
- The home page loads its stylesheet from `http://localhost:3000/styles.css`.
- Open `http://localhost:3000/health` to confirm the server is responding; it returns `{"status":"ok"}`.
- Open `http://localhost:3000/login` and sign in with the configured staff password.
- The protected dashboard and clinic workflows are available at `http://localhost:3000/dashboard`.
- Appointment times are entered and displayed in the `Asia/Kolkata` clinic time zone and stored in UTC.
