# Doctor Tracker

Doctor Tracker gives a clinic administrator one secure place to manage doctors and their patients: add and find records in seconds, spot critical cases by colour, and see admissions and workload on a live dashboard, on a phone or a desktop.

## Setup
You need Node.js 20+ and a MongoDB database (a free Atlas cluster works).

1. `cd server && cp .env.example .env`, fill in the values, then `npm install && npm start`.
2. In a second terminal: `cd client && cp .env.example .env.local`, then `npm install && npm run dev`.
3. Open http://localhost:3000 and sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD`. The admin account is created on the first server start.

## Architecture
Browser → Next.js client → REST API (`/api`, JWT bearer token) → Express → Mongoose → MongoDB.

- `server/src`: models and indexes, authentication, routes and aggregations.
- `client/app`: pages. `client/components`: layout and the shared record list. `client/lib`: API helper and field definitions.

The server checks the token on every data route. The client redirect is only for convenience.

## Technical decisions
**Indexed prefix search instead of free-form regex.** A case-insensitive "contains" regex cannot use an index efficiently. Each record stores lowercase search terms in an indexed `keys` array, and queries use an anchored prefix (`^term`). The trade-off: search matches the start of a name, word, phone number or email, not the middle. Records written outside Mongoose would need `keys` filled in.

**One reusable list component with local state instead of Redux.** Doctors and patients share search, filters, pagination and forms. No data is shared widely between pages, so a global store would add code without benefit. Search is debounced and outdated requests are aborted.

## Screenshots
| Desktop | Mobile |
|---|---|
| ![Desktop](docs/desktop.png) | ![Mobile](docs/mobile.png) |
