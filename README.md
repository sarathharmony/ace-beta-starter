# ace-beta-starter

An **ACE starter app**: a runnable full-stack TypeScript template that pairs a
**NestJS** REST API with a **React + Vite** single-page app. It demonstrates the
ACE service-declaration convention (`ace.json`).

## Production model: one process on port 3000

In production the app runs as a **single process on port `3000`**. NestJS serves
the prebuilt React SPA at `/` (via `@nestjs/serve-static`) and exposes the REST
API under `/api`, so the platform's reverse proxy only needs to front-end
`127.0.0.1:3000`:

| Path             | Served by                              |
| ---------------- | -------------------------------------- |
| `/api/health`    | NestJS `HealthController`              |
| `/api/tasks`     | NestJS `TasksController`               |
| `/` + client routes | React SPA `index.html` (static build) |

The build compiles the frontend to `packages/frontend/dist`, then the backend to
`packages/backend/dist`. At runtime `ServeStaticModule` resolves the SPA from
`path.join(__dirname, '..', '..', 'frontend', 'dist')` (i.e.
`packages/frontend/dist`) and excludes `/api/(.*)` so API requests reach the
controllers.

Run the production bundle locally:

```bash
pnpm install
pnpm --filter @ace-beta-starter/frontend build && pnpm --filter @ace-beta-starter/backend build
cd packages/backend && PORT=3000 node dist/main.js
# open http://localhost:3000
```

## Local development (two-process mode)

For fast iteration you can still run the API and Vite dev server separately. The
Vite dev server proxies `/api` to the backend.

## API

- `GET /api/health` → `{ "status": "ok" }`
- `GET /api/tasks` → list tasks
- `POST /api/tasks` `{ "title": string }` → create a task
- `DELETE /api/tasks/:id` → delete a task

Tasks are stored in memory (no database), so they reset on backend restart.

## Run locally

Requires **Node 20+** and **pnpm 9+**.

```bash
# from the repo root
pnpm install

# start both processes together (backend :3000 + frontend :5173)
pnpm dev
```

Then open http://localhost:5173. The Vite dev server proxies `/api` calls to the
backend on port 3000, so no CORS or extra config is needed in the browser.

You can also run each process on its own:

```bash
pnpm --filter @ace-beta-starter/backend start:dev   # API on :3000
pnpm --filter @ace-beta-starter/frontend dev        # UI on :5173
```

## How ACE runs this

This repo follows the ACE `ace.json` convention. The ACE engine reads
[`ace.json`](./ace.json) and runs the app on a VM as a single service:

- `instance_init` installs the Node toolchain and runs [`ace-setup.sh`](./ace-setup.sh)
  (which runs `pnpm install`) before the build.
- The single `app` service (cwd `packages/backend`) builds the frontend then the
  backend via `build_command`, starts with `node dist/main.js`, listens on port
  `3000`, and is health-checked at `/api/health`.

You don't need to invoke `ace.json` yourself for local dev — `pnpm dev` is enough.
It exists so the ACE engine can provision and run the app in the cloud.

## Layout

```
ace-beta-starter/
├─ ace.json                 # ACE service declaration (read by the engine)
├─ ace-setup.sh             # toolchain/install hook run before services start
├─ package.json             # pnpm workspace + root dev/build scripts
├─ pnpm-workspace.yaml
└─ packages/
   ├─ backend/              # NestJS: serves SPA + REST API on :3000 (prod)
   └─ frontend/             # React + Vite SPA (built into dist/, :5173 in dev)
```
