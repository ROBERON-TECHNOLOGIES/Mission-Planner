# Missing Manual Production Readiness Audit

**Audit date:** 2026-08-10  
**Scope:** Existing React/Vite frontend, Node HTTP API, and SQLite MVP

## Current Architecture

- React 19 and Vite frontend in `src/`.
- React Router route tree in `src/App.jsx`.
- Shared authenticated-shell header/footer in `src/components/AppLayout.jsx`.
- Node's built-in HTTP server in `server/index.js`.
- SQLite persistence through Node's built-in `node:sqlite` API.
- Bearer tokens stored in browser `localStorage` and persisted as plaintext session tokens in SQLite.
- Vite proxies `/api` to a local API process on port 4000.

## Current Routes

- `/login`
- `/home`
- `/learning`
- `/community`
- `/workshops`
- `/store`
- `/about`
- `/contact`
- `/` and unknown routes redirect based on local authentication state.

## Current API Endpoints

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/me`
- `POST /api/newsletter`
- `POST /api/contact`
- `GET /api/content`

## Current Database Tables

- `users`
- `sessions`
- `newsletter_subscribers`
- `contact_messages`
- `programs`
- `workshops`

The schema is created at server startup with `CREATE TABLE IF NOT EXISTS`; there is no migration runner or migration history.

## Findings

### CRITICAL

- The marketing experience was authentication-gated, preventing anonymous visitors from discovering public content.
- Session tokens are stored directly in the database and browser `localStorage`; this is not an appropriate production session design.
- The API used `Access-Control-Allow-Origin: *` while also handling authenticated requests.
- The server has no rate limiting, CSRF strategy, security headers, request IDs, or structured error boundary.
- There is no production database migration/backup/restore process.

### HIGH

- API routes were not versioned.
- User-controlled request bodies had only ad hoc validation and no consistent validation error shape or length limits.
- The development demo account was seeded unconditionally and shown in the login UI.
- The frontend had no centralized unauthorized/network error handling beyond throwing `Error`.
- Contact and newsletter flows lack abuse protection and operational ownership.
- There is no automated test suite for authentication, persistence, or API validation.
- The app has no documented environment configuration contract.

### MEDIUM

- Marketing content is embedded directly in page components rather than separated into content/data modules.
- Workshop/program records are seeded minimally and public pages still contain placeholder copy.
- SQLite is suitable for local development/MVP use, but not yet configured for managed production operation.
- MongoDB learning collections and access code now exist, but Atlas connectivity could not be verified in this environment because outbound access to the configured host was blocked.
- Large image assets and the drone animation need a measured performance pass.
- SEO metadata is currently limited to the root document and there is no robots/sitemap structure.
- Some accessibility and reduced-motion improvements exist, but route-level testing and contrast verification are incomplete.

### MANUAL / BUSINESS DECISION

- Pricing, payment provider, subscriptions, inventory, refunds, taxes, and fulfillment.
- Final program schedules, requirements, outcomes, and enrollment rules.
- Community moderation, reporting, reputation, and role policy.
- Institutional contracts, permissions, and licensing.
- Privacy policy, terms, retention/deletion policy, consent language, and support ownership.
- Production hosting, managed database, email provider, object storage, monitoring, and alert owners.
- Real statistics, partner names, testimonials, project counts, and workshop attendance.

## Known Placeholder or Development Content

- Social login buttons are explicitly unavailable and do not connect to providers.
- Several page sections describe future database/CMS integrations.
- Contact details and login-page statistics require product-owner verification before public launch.
- A demo user may exist in older local SQLite files; new server starts no longer need to create one.

## Recommended Next Phase

1. Choose production identity/session, database, email, hosting, and observability providers.
2. Add migrations, isolated test database setup, and CI checks.
3. Replace verified placeholder content with approved editorial data.
4. Implement only the approved enrollment/workshop/community business rules.
5. Complete a security, accessibility, performance, and browser/device review before launch.

This audit is intentionally conservative. A successful build or lint run does not mean the application is production-ready.

## Verification Snapshot

- **PASS** `npm run lint` (existing Fast Refresh warnings remain).
- **PASS** `npm run typecheck`.
- **PASS** `npm run test` (deterministic validation/scoring tests).
- **PASS** `npm run build`.
- **BLOCKED** `npm run mongo:test` because the environment denied the Atlas connection with `EACCES`; the configured URI was not printed.
- **NOT RUN** full Mongo integration tests against an isolated database; no test database was provisioned by this pass.
