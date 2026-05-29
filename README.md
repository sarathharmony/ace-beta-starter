# ace-beta-starter

An **ACE starter app**: a runnable full-stack TypeScript template that pairs a
**NestJS** REST API with a **React + Vite** single-page app. It demonstrates the
ACE service-declaration convention (`ace.json`) so the ACE engine can run both
services on a dev VM.

## Services

| Service    | Stack             | Port  | Notes                                   |
| ---------- | ----------------- | ----- | --------------------------------------- |
| `backend`  | NestJS (Express)  | 4000  | REST API under `/api`                   |
| `frontend` | React + Vite + TS | 5173  | SPA, proxies `/api` → `http://localhost:4000` |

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

# start both services together (backend :4000 + frontend :5173)
pnpm dev
```

Then open http://localhost:5173. The Vite dev server proxies `/api` calls to the
backend on port 4000, so no CORS or extra config is needed in the browser.

You can also run each service on its own:

```bash
pnpm --filter @ace-beta-starter/backend start:dev   # API on :4000
pnpm --filter @ace-beta-starter/frontend dev        # UI on :5173
```

## How ACE runs this

This repo follows the ACE `ace.json` convention. The ACE engine reads
[`ace.json`](./ace.json) and launches each declared service on a dev VM:

- `instance_init` installs the Node toolchain and runs [`ace-setup.sh`](./ace-setup.sh)
  (which runs `pnpm install`) before any service starts.
- Each entry in `services[]` declares a `cwd`, start `command`, and `port`. The
  engine starts these processes and routes traffic to the declared ports.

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
   ├─ backend/              # NestJS REST API (:4000)
   └─ frontend/             # React + Vite SPA (:5173)
```
