# TaskHive — frontend

Angular client for [TaskHive](https://github.com/Yam0r/TaskHive), a task manager with projects,
deadlines and a calendar. The backend is a Spring Boot REST API; this app talks to it through a
client generated from its OpenAPI spec.

**Live demo:** [YOUR DEMO URL]

## Features

- Sign up and sign in with JWT; the token's expiry is checked on the client, and any `401`
  from the API logs the user out.
- Dashboard: task counts, a 7-day created / completed chart, deadlines for the week ahead,
  progress per project.
- My tasks: filter by status, change status in one click, create and edit tasks.
- Calendar: tasks shown on their due date; click a day to add a task, drag a task to move
  its deadline.
- Light and dark theme, English / Русский / Čeština, both remembered per device.

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Angular 22 (standalone components, signals, zoneless) |
| API client | Generated with OpenAPI Generator (`typescript-angular`) |
| i18n | Transloco, translations in `public/i18n/*.json` |
| Charts / calendar | Chart.js via ng2-charts, FullCalendar 7 |
| Tests | Vitest |
| CI | GitHub Actions: tests and production build on every push and PR |

## Running locally

Requires Node 22+ and the [backend](https://github.com/Yam0r/TaskHive) running on
`http://localhost:8080`.

```bash
npm ci
npm start          # http://localhost:4200
```

## Useful commands

```bash
npm test                      # unit tests (Vitest)
npx ng build                  # production build into dist/
npm run generate:api          # regenerate src/app/api from the running backend's OpenAPI spec
```

`src/app/api` is generated code: change the backend, then regenerate, instead of editing it.

## Project structure

```
src/app/
  api/          generated API client (do not edit)
  core/         auth (token, guards, interceptor), i18n, theme, task store
  components/   reusable UI: sidebar, charts, task dialog, lists
  pages/        routed, lazy-loaded pages: dashboard, tasks, calendar, settings, login
src/environments/  API URL per build (development / production)
public/i18n/       translations
```
