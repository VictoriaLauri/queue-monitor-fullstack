# Background Jobs + Live Status Dashboard

Full-stack assessment submission: Node.js backend + React frontend for submitting jobs and tracking live state changes.

## Screenshots

![Dashboard - All Jobs](frontend/src/assets/dashboard_all.png)
![Dashboard - Failed Filter](frontend/src/assets/dashboard_failed.png)

## Tech Stack

- Backend: Node.js, Express, TypeScript
- Frontend: React, Vite, TypeScript
- Testing: Vitest, Supertest
- Persistence: file-backed JSON (`backend/data/jobs.json`)

## Run Locally

Prerequisites: Node.js 20+ and npm 10+

```bash
npm install
```

```bash
# backend only
npm run dev --workspace backend

# frontend only
npm run dev --workspace frontend

# both apps
npm run dev
```

- Backend URL: `http://localhost:3001`
- Frontend URL: `http://localhost:5173`

## API Summary

- `POST /jobs` - create a job (`queued`) and start background processing
- `GET /jobs` - list all jobs with current state
- `GET /jobs/:id` - fetch one job
- `POST /jobs/:id/retry` - retry a failed job once
- `DELETE /jobs` - clear all jobs
- `GET /health` - readiness check

## Testing

```bash
# all tests (required single command)
npm test

# backend only
npm run test --workspace backend

# frontend only
npm run test --workspace frontend
```

## Build

```bash
npm run build
```

## Brief Coverage

- Required backend endpoints implemented (`POST /jobs`, `GET /jobs`, `GET /jobs/:id`)
- Jobs process asynchronously with random delay (3-7s) and ~20% failure simulation
- Frontend has submit form, live polling, state indicators, and created timestamps
- Minimum backend tests are present and passing
- Tests are runnable via a single `npm test` command

## Beyond the Basic Brief

- Added backend persistence via `backend/data/jobs.json` so job state survives server restarts.
- Added `POST /jobs/:id/retry` with retry-once enforcement and backend-persisted retry flags.
- Added `DELETE /jobs` to clear all jobs for faster demo/reset workflows.
- Added job details panel in the frontend, including on-demand `GET /jobs/:id` fetch flow.
- Added failed-only filtering and explicit "last refreshed" metadata to improve monitoring UX.
- Added accessibility-focused UI baseline: semantic landmarks/headings, skip link, keyboard-operable actions, and visible focus states.
- Added extra backend tests beyond minimum requirements (persistence, retry path, clear-all path) and frontend test coverage for UI/API helpers.

## My Approach

- **Backend-first delivery:** implemented and validated API behavior before UI wiring to reduce integration churn and lock down contracts early.
- **Layered backend structure:** kept route handlers thin and moved lifecycle logic into `JobService`, processing into `JobProcessor`, and persistence behind a repository interface for maintainability and easier test coverage.
- **Non-blocking job creation:** designed `POST /jobs` to return immediately with `queued`, then trigger background processing asynchronously so the endpoint stays responsive under load.
- **Deterministic processing model:** used explicit state transitions (`queued -> processing -> done/failed`) with randomized duration/failure simulation to match brief behavior while keeping logic easy to reason about.
- **Pragmatic persistence choice:** used file-backed JSON instead of pure in-memory storage to keep setup lightweight but preserve state across restarts and make debugging/review easier.
- **Error handling strategy:** normalized API failures into clear HTTP responses/messages and surfaced user-friendly frontend error states rather than exposing raw exceptions.
- **Testing focus:** prioritized required backend API tests first, then added frontend behavior-oriented tests around utility/API logic to keep `npm test` reliable and fast.
- **Incremental frontend UX:** delivered core dashboard requirements first (submit, polling, status visibility), then added practical operator flows (failed filter, retry-once, clear-all, details panel) without over-engineering.

## Future Improvements

- **Job details UX:** add an explicit "reset to latest job" action and improve selection/fallback behavior.
- **Local storage:** persist filter state, details collapse state, and selected job context across refreshes.
- **Retry hardening:** add idempotency keys and stronger duplicate-submission protections.
- **Retry observability:** track richer retry lineage (attempt chain + metadata) for auditability.
- **Policy configurability:** make retry limits and rules configurable instead of fixed.
