# Background Jobs + Live Status Dashboard

Full-stack assessment project with a Node.js backend and React frontend.

## Current Status

- Backend API is implemented with Express + TypeScript.
- Job processing is asynchronous and persisted to `backend/data/jobs.json`.
- Backend tests are implemented and passing.
- Frontend is currently scaffolded and not yet wired to backend endpoints.

## Tech Stack

- Backend: Node.js, Express, TypeScript, Vitest, Supertest
- Frontend: React, Vite, TypeScript
- Persistence: JSON file storage (`backend/data/jobs.json`)

## Project Structure

- `backend/src/app.ts` - Express routes and API error handling
- `backend/src/server.ts` - runtime wiring and server startup
- `backend/src/services/*` - business logic and background processing
- `backend/src/repositories/*` - persistence interface and file-backed implementation
- `backend/src/__tests__/jobs.api.test.ts` - backend API tests
- `frontend/src/*` - frontend application (currently scaffold state)

## Getting Started

### Prerequisites

- Node.js 20+ (LTS recommended)
- npm 10+

### Install dependencies

```bash
npm install
```

## Run Locally

### Backend only

```bash
npm run dev --workspace backend
```

Backend runs at `http://localhost:3001`.

### Frontend only

```bash
npm run dev --workspace frontend
```

Frontend runs at Vite default (`http://localhost:5173` unless changed).

### Run both

```bash
npm run dev
```

## Backend API

### `POST /jobs`

Creates a new job.

Example request body:

```json
{
  "name": "Generate report"
}
```

Example response (`201`):

```json
{
  "id": "uuid",
  "name": "Generate report",
  "status": "queued",
  "createdAt": "2026-03-15T12:00:00.000Z"
}
```

### `GET /jobs`

Returns all jobs and their latest states.

### `GET /jobs/:id`

Returns one job by ID, or `404` if missing.

### `GET /health`

Simple readiness check.

## Testing

### Backend tests

```bash
npm run test --workspace backend
```

### Workspace test command

```bash
npm test
```

At the moment, root workspace tests fail because frontend has no test files yet. Backend tests pass.

## Build

### Backend build

```bash
npm run build --workspace backend
```

### Workspace build

```bash
npm run build
```

## My Approach

- Built backend first to lock down API behavior before frontend integration.
- Separated concerns into routes, service, processor, and repository layers for clarity and testability.
- Used file-backed persistence (`jobs.json`) to retain data across server restarts while staying lightweight.
- Kept `POST /jobs` non-blocking by triggering background processing asynchronously.
- Added API-level tests that cover required behaviors from the brief, plus persistence verification.

## Solution Notes

- **Framework choice:** moved to Express for familiar, explicit route/middleware handling.
- **Persistence choice:** used JSON file storage instead of only in-memory data so progress survives restart and can be inspected during debugging.
- **Repository abstraction:** introduced `JobRepository` interface so storage can be swapped later (e.g. DB) without changing service logic.
- **Safety in writes:** writes are serialized and use temp-file rename to reduce partial-write corruption risk.
- **Async processing design:** processing updates states (`queued -> processing -> done/failed`) in background to satisfy immediate API response requirement.
- **Testing strategy:** used Vitest + Supertest for fast API integration tests against a real app instance and isolated temp data files.