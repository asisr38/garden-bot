# Garden Bot IoT Dashboard (PWA)

Production-oriented IoT dashboard for Raspberry Pi projects.

- Frontend: React + Vite + TypeScript + Tailwind + Framer Motion + PWA
- Backend: Express + WebSocket
- Data layer: repository abstraction (`memory` or `supabase`)

## Monorepo

- `apps/api` - API + WebSocket
- `apps/web` - dashboard PWA
- `packages/shared` - shared types/schemas
- `database/migrations` - SQL schema

## Prerequisites

- Node.js `22+`
- npm `10+`
- Optional: Docker + Docker Compose

## Install

```bash
npm install
```

## Environment

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

Default local URLs:

- API: `http://localhost:4000`
- Web: `http://localhost:5173`
- WS: `ws://localhost:4000/ws`

## Run Locally

Terminal 1:

```bash
npm run dev:api
```

Terminal 2:

```bash
npm run dev:web
```

Open:

- Web app: `http://localhost:5173`
- Health: `http://localhost:4000/health`

## Generate Mock Readings

With API running:

```bash
npm run mock:ingest -w apps/api
```

## Build/Test/Lint

```bash
npm run build
npm run test
npm run lint
```

## PWA Notes

Installable app assets live in `apps/web/public`:

- `manifest.webmanifest`
- `favicon.svg`
- `favicon.ico`
- `apple-touch-icon.png`
- `icons/icon-192.png` (maskable)
- `icons/icon-512.png` (maskable)

Offline behavior:

- static assets: cache-first
- app shell: stale-while-revalidate
- selected API GETs: network-first with 3s timeout
- fallback page: `offline.html` + in-app `/offline` route

## Docker

```bash
docker compose up --build
```

Access:

- API: `http://localhost:4000`
- Web: `http://localhost:4173`

Stop:

```bash
docker compose down
```

## Supabase Mode

1. Run `database/migrations/001_init.sql` in Supabase SQL editor.
2. Set `apps/api/.env`:

```env
REPOSITORY_PROVIDER=supabase
SUPABASE_URL=https://<project>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
```

3. Restart API.

## Raspberry Pi Deployment

### Native (Raspberry Pi OS)

1. Install Node.js 22 ARM build.
2. Clone repo.
3. Install deps:

```bash
npm install
```

4. Configure env files.
5. Build:

```bash
npm run build
```

6. Start API:

```bash
npm run start -w apps/api
```

7. Serve web build:

```bash
npm run preview -w apps/web -- --host --port 4173
```

### Docker on Pi

1. Install Docker Engine + Compose plugin.
2. Run:

```bash
docker compose up --build
```

(Base images are ARM-compatible: `node:22-bookworm-slim`.)
