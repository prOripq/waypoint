# Waypoint

Waypoint is a modular React workspace for a project team. Use the overview to track sprint progress, the task board to manage work, and settings to update your local profile and task notifications.

## Run locally

Use Node.js 20.19+ or 22.12+ on an active LTS release.

```bash
npm ci
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173). On Windows PowerShell, use `npm.cmd` if execution policy blocks `npm.ps1`.

| Command | Purpose |
| --- | --- |
| `npm test` | Run the reducer and asynchronous task API tests using Node's test runner. |
| `npm run build` | Build the SPA into `dist/`. |
| `npm run preview` | Serve the production build locally at [http://127.0.0.1:4173](http://127.0.0.1:4173). |

## Features

- **Overview** shows task totals, completion rate, a status chart, and the five most recently updated or seeded tasks. The metric cards and chart legend link to the matching board view.
- **Task board** groups work into three status columns. Tasks can be created, edited, searched by title or assignee, and filtered by status.
- **Settings** updates the workspace profile and notification preference. **Simulate load error** triggers a one-time mock API failure. Click **Try again** to recover.

The single-user demo stores tasks and preferences in the browser. A fresh origin starts with 12 seeded tasks. The development and preview ports have separate data. Use a private window to demonstrate the seeded state without affecting your saved work.

## Structure

```text
src/
  app/                   Shell, routes, composition and styles
  core/                  Task model, mock API, reducer and providers
  features/
    overview/            Overview container, metrics, chart and task table
    tasks/               Task board and task editor containers and presenters
    settings/            Profile, notification preferences and recovery demo
  shared/                Avatars and task display/request components
  main.jsx               React entry point and API dependency wiring
scripts/
  task-flow.test.js      Reducer and mock API checks
docs/
  architecture.md        Design and data flow
  architecture.png       System architecture diagram
  technical-report.pdf   Six-page technical report
  demo-and-defense.md    Six-minute demonstration and defense notes
```

[Architecture](docs/architecture.md) · [Technical report](docs/technical-report.pdf) · [Demo and defense](docs/demo-and-defense.md)
