# Moduboard

A single-page application for project management and analytics: a task board, a dashboard, notifications, settings and a user profile. It is built as a set of independent feature modules on React, TypeScript and Redux Toolkit.

Assignment 1, "Design and Implementation of a Modular Frontend Application Architecture".
Author: Beknur Amanzhan, group CSE-2604M, Astana IT University.

![Dashboard](docs/img/dashboard.png)

![Task board](docs/img/tasks.png)

The studio, its projects and the people in the screenshots are invented.

## Run it

You need Node.js 22.13 or newer.

```bash
npm ci
npm run dev
```

Open http://localhost:5173 and press **Sign in**. The demo account is already filled in:

| Email | Password |
| --- | --- |
| `demo@moduboard.dev` | `demo1234` |

No backend is needed. A mock REST API ([Mock Service Worker](https://mswjs.io)) answers the requests inside the browser. Its data lives in memory, so reloading the page restores the initial tasks.

### Other commands

| Command | What it does |
| --- | --- |
| `npm run build` | Type check and production build into `dist` |
| `npm run preview` | Serves the production build |
| `npm test` | Unit, integration and architecture tests |
| `npm run lint` | ESLint, including the rules for layer boundaries |
| `npm run check` | All of the above checks and the build |
| `npm run experiment:removal` | Removes each feature in turn and reports which files break |

### Using a real backend

Copy `.env.example` to `.env.local`, set `VITE_USE_MOCKS=false` and point `VITE_API_BASE_URL` at the server.

## Architecture

![Architecture diagram](docs/architecture.png)

Dependencies go in one direction:

```
app  ->  features (through index.ts only)  ->  shared
```

- **app** assembles the application: it builds the store, the router and the navigation from the list in `src/app/registry.ts`.
- **features** hold the functionality. A feature never imports another feature.
- **shared** holds contracts, the HTTP client, store helpers and generic UI. It does not know that features exist.

ESLint enforces these rules, and `tests/architecture.test.tsx` checks that the rules themselves work. GitHub Actions runs `npm run check` on every push.

A failure stays inside its feature. A page that crashes shows its own error page, and a widget that crashes disappears from the header while everything else keeps working.

### How features communicate

Features exchange domain events declared in `src/shared/contracts/events.ts`. Completing a task looks like this:

```mermaid
sequenceDiagram
    participant U as Board (tasks)
    participant S as Store
    participant A as REST API
    participant N as notifications
    participant D as analytics
    U->>S: moveTask(task, done)
    S-->>U: card moves at once
    S->>A: PATCH /tasks/:id
    alt saved
        A-->>S: 200
        S->>N: taskStatusChanged
        N-->>N: add notification, show toast
        S->>D: taskStatusChanged
        D->>A: GET /analytics/summary
    else refused
        A-->>S: 503
        S-->>U: card returns, error is shown
    end
```

## Project structure

```
src/
  app/                  composition root
    main.tsx            entry point: services, store, router
    registry.ts         list of installed features
    store.ts            builds the store from feature modules
    router.tsx          builds lazy routes from feature modules
    services.ts         creates the injected services
    layout/             shell, 404 and error pages
  features/
    tasks/              board, filters, optimistic updates
      api/              requests to the server
      model/            slice, thunks, pure rules, view-model hook
      ui/               container (BoardPage) and presenters
      index.ts          public contract of the feature
    analytics/          dashboard and charts
    notifications/      bell, list, toast
    settings/           theme and notification preferences
    auth/               session, sign-in, profile
  shared/
    api/                HTTP client, errors, token storage
    contracts/          domain events, FeatureModule type
    lib/                typed thunks, request states, hooks, dates
    ui/                 AsyncView, Button, Field, Page, Avatar, ProjectLabel
  mocks/                mock REST API and its demonstration data (seed.ts)
tests/                  unit, integration and architecture tests
experiments/            measurements used in the report
docs/                   diagram and screenshots
.github/workflows/      runs the checks on every push
```

## Adding a feature

1. Create `src/features/<name>` with a slice, pages and an `index.ts` that exports a `FeatureModule`.
2. Add it to the array in `src/app/registry.ts`.

Routes, navigation, the reducer, listeners and lint rules follow from these two steps.

## Seeing loading and error states

The **Mock API** switch in the bottom left corner changes how the server behaves:

| Mode | What to try |
| --- | --- |
| Slow | Reload data on any page to see the loading state |
| Failing | Move a card: it returns to its column with a message |
| Session expired | Any request leads back to the sign-in form |
