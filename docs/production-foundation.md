# Production Foundation Pass

This pass prepares the Missing Manual MVP for the next product-engineering phase without inventing pricing, commerce, community policy, or learning rules.

## Changed Automatically

- Separated public marketing routes from authenticated `/app` routes.
- Added versioned `/api/v1` aliases while retaining the existing `/api` paths for local compatibility.
- Added centralized request validation and consistent JSON error responses.
- Added safe CORS configuration, security headers, body-size limits, and request IDs.
- Added environment configuration through `.env.example` values.
- Removed unconditional demo-account seeding and the visible demo credentials from production UI.
- Added database schema documentation and a replaceable database boundary note.
- Added public SEO metadata, `robots.txt`, and sitemap structure.
- Added a test command and foundation tests for validation and API helpers.
- Added a separate MongoDB learning foundation with repeatable collection/index validation, repositories, deterministic assessment scoring, personalized path logic, enrollment, and progress endpoints.

## Remaining Engineering Work

- Replace localStorage bearer sessions with secure, revocable HttpOnly cookie sessions or an approved identity provider.
- Add migrations, backups, restore tests, and managed PostgreSQL deployment.
- Add rate limiting, CSRF protection if cookie auth is selected, email verification, and password reset.
- Add CI, browser tests, error tracking, structured logs, and operational alerts.
- Add isolated MongoDB integration tests for retrieval, enrollment, progress, authorization, and cross-user access.
- Complete image optimization and measured mobile animation performance work.

## Remaining Product Decisions

Pricing, enrollment, payment, inventory, workshop capacity, moderation, roles, institutional workflows, analytics KPIs, and notification policy remain intentionally undecided.

## Verification Status

See `docs/production-readiness-audit.md` and the final implementation report for PASS, FAIL, and BLOCKED checks.
