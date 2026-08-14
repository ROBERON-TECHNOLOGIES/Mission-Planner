# Missing Manual

React + Vite frontend with a small Node API backed by SQLite for local development.

## Development

Start the API in one terminal:

```bash
npm run server
```

Start Vite in another:

```bash
npm run dev
```

Copy `.env.example` to `.env` when local configuration needs to be changed. The API runs at `http://127.0.0.1:4000` and Vite proxies `/api` requests to it. The SQLite database is created at `server/data/missing-manual.sqlite` on first start.

## Architecture

- Public marketing routes: `/home`, `/learning`, `/community`, `/workshops`, `/store`, `/about`, and `/contact`.
- Authenticated workspace routes: `/app`, `/app/dashboard`, `/app/learning`, `/app/projects`, `/app/community`, and `/app/account`.
- API compatibility paths remain under `/api`; new clients should use `/api/v1`.
- Frontend API access is centralized in `src/services/api.js`.
- Server validation is isolated in `server/validation.js`.
- Current SQLite schema is documented in `docs/database-schema.md`.
- MongoDB learning data access is organized under `server/repositories/` and `server/services/`.

The backend currently supports:

- account registration, login, sessions, and logout;
- newsletter subscriptions;
- contact messages;
- seeded program content and a content endpoint;
- health checks at `/api/v1/health` and the legacy `/api/health` path.

Demo accounts are not created or displayed by default. A development-only seed can be explicitly enabled with `SEED_DEMO_USER=true`, but the generated password is intentionally not shown by the application.

## Checks

```bash
npm run build
npm run lint
npm run test
npm run typecheck
```

MongoDB foundation commands load `.env` without printing its values:

```bash
npm run mongo:setup
npm run mongo:test
npm run mongo:seed:journey
npm run mongo:seed:assessment
```

## Known Limitations

SQLite, localStorage bearer sessions, placeholder editorial content, and the single-process API are development/MVP foundations. Payments, commerce, community moderation, production email, migrations, managed backups, rate limiting, observability, and deployment automation remain blocked until product and infrastructure decisions are approved.

See `docs/production-readiness-audit.md` and `docs/production-foundation.md` for the full status.
