# Missing Manual
## Production Product Specification

**Document status:** Production planning baseline  
**Product:** Missing Manual  
**Primary promise:** Learn engineering by building real things with real people.  
**Initial wedge:** Drone assembly, flight systems, workshops, and build community.

## 01 - Business Model

Missing Manual is a project-based engineering learning and community platform. It combines guided programs, physical builds, live workshops, peer collaboration, mentors, competitions, and hardware kits.

The product should feel like an accessible place to start building, not a conventional course marketplace. Technical depth increases as the user progresses.

**Business goals:**

- Convert curiosity into a first completed build.
- Convert first builds into paid programs, workshops, kits, and community participation.
- Build repeat usage through projects, challenges, cohorts, and events.
- Create institutional revenue without making the consumer experience corporate.

## 02 - Target Customers

### Primary segments

- **Curious beginners:** Want to understand how technology works and need a welcoming first project.
- **Students:** Want practical projects beyond coursework and portfolios that demonstrate ability.
- **Working professionals:** Want applied engineering skills, stronger projects, or a change from passive learning.
- **Families and groups:** Want a shared, screen-light technical activity.
- **Existing builders:** Want feedback, harder problems, teammates, mentors, and competitions.

### Institutional segments

- Colleges and engineering departments.
- Schools and STEM programs.
- Industrial learning and development teams.
- Faculty and educator development programs.
- Community labs, makerspaces, and partner organizations.

## 03 - Revenue Model

### Primary revenue

- Paid beginner and advanced programs.
- Live workshop registration.
- College and industrial workshop contracts.
- Drone kits, components, spare parts, and educational kits.
- Cohort or community memberships with premium benefits.

### Secondary revenue

- Sponsored competitions and build challenges.
- Partner-led programs.
- Mentor sessions and project reviews.
- Certification or assessment fees where they provide real value.

The free product should include the homepage, public build stories, selected community content, introductory resources, and event discovery. Paid value should come from guided outcomes, equipment, access, feedback, and accountability.

## 04 - User Journeys

### Beginner journey

1. Lands on Home and understands Missing Manual within ten seconds.
2. Chooses “Build your first drone” or another accessible entry path.
3. Creates an account.
4. Reviews the program, requirements, schedule, and price.
5. Pays and joins a cohort or workshop.
6. Completes modules and physical build milestones.
7. Shares a build log or project result.
8. Joins the community and selects the next project.

### Existing builder journey

1. Finds a project, challenge, or workshop.
2. Reviews technical requirements and expected outcome.
3. Joins a team or community thread.
4. Ships a project, submits evidence, or enters a competition.
5. Receives feedback and discovers a harder track.

### Institutional journey

1. Reviews workshop and program outcomes.
2. Sends an inquiry through Contact.
3. Receives a proposal, schedule, and participant plan.
4. Signs an agreement and pays an invoice.
5. Participants attend, build, and receive follow-up resources.
6. Institution receives outcome reporting.

## 05 - Product Architecture

### Frontend

- React 19 with Vite.
- React Router for route-level navigation.
- CSS custom properties for light/dark themes.
- GSAP for the interactive drone assembly sequence.
- Accessible semantic HTML with progressive enhancement.

### Backend

- Node.js HTTP API.
- Versioned REST endpoints under `/api`.
- SQLite for local development and MVP persistence.
- Production database should migrate to PostgreSQL or a managed relational database.
- Object storage for project images, workshop media, certificates, and user uploads.

### Core domains

- Identity and accounts.
- Programs and learning progress.
- Community and projects.
- Workshops and registrations.
- Store and orders.
- Payments and entitlements.
- Communications and notifications.
- Administration and audit logs.

## 06 - Feature Specification

### MVP features

- Public homepage and product explanation.
- Account registration, login, logout, and session persistence.
- Light/dark theme preference.
- Program catalog and program detail pages.
- Workshop discovery and contact/inquiry flow.
- Newsletter subscription.
- Contact message submission.
- Interactive drone assembly demonstration.
- Admin-ready database records for users, programs, workshops, messages, and subscribers.

### Production features

- User dashboard with enrolled programs, progress, certificates, and saved projects.
- Course/module content with video, text, downloads, quizzes, and completion states.
- Project build logs with images, status, tags, and comments.
- Community posts, replies, reactions, reports, and moderation.
- Team formation and private project spaces.
- Workshop registration, waitlists, attendance, reminders, and feedback.
- Search, filtering, and content discovery.
- Store catalog, cart, orders, shipping, refunds, and inventory.
- Accessibility settings and reduced-motion support.

## 07 - Database Architecture

### Required tables

- `users`: identity, role, profile, status, timestamps.
- `sessions`: hashed or revocable session tokens and expiry.
- `programs`: title, description, level, status, pricing, media.
- `modules`: program content units and ordering.
- `enrollments`: user-program relationship, payment state, progress.
- `module_progress`: completion and assessment state.
- `projects`: owner, title, description, status, visibility.
- `project_media`: object-storage keys and metadata.
- `community_posts`: author, content, project relation, moderation status.
- `comments`: post/project replies and moderation status.
- `workshops`: schedule, location, capacity, audience, status.
- `workshop_registrations`: attendee, workshop, payment, attendance state.
- `products`: kits, parts, merchandise, price, inventory.
- `orders` and `order_items`: checkout and fulfillment records.
- `payments`: provider IDs, amount, currency, status, event timestamps.
- `newsletter_subscribers`: email, consent, unsubscribe state.
- `contact_messages`: inquiry data, status, assignee, internal notes.
- `notifications`: recipient, type, delivery state, provider ID.
- `audit_logs`: actor, action, entity, metadata, IP, timestamp.

### Data rules

- Use UUIDs or opaque IDs for public identifiers.
- Store timestamps in UTC.
- Enforce unique email addresses case-insensitively.
- Use foreign keys and database-level constraints.
- Never store plaintext passwords or payment card data.
- Add created, updated, and soft-delete/status fields where operational recovery matters.
- Use migrations for every schema change.

## 08 - API Architecture

Base path: `/api/v1` for production. The current MVP uses `/api` and should be versioned before external consumers depend on it.

### Identity

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `POST /auth/refresh`
- `GET /auth/me`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`

### Content

- `GET /programs`
- `GET /programs/:id`
- `GET /programs/:id/modules`
- `GET /workshops`
- `GET /workshops/:id`
- `GET /projects`
- `GET /projects/:id`

### User actions

- `POST /enrollments`
- `GET /me/dashboard`
- `POST /projects`
- `POST /projects/:id/media`
- `POST /newsletter/subscribe`
- `POST /contact`
- `POST /workshops/:id/register`

### Operations

- `GET /admin/metrics`
- `GET /admin/contact-messages`
- `PATCH /admin/workshops/:id`
- `PATCH /admin/posts/:id/moderation`
- `POST /webhooks/payments`

### API standards

- JSON request and response bodies.
- Consistent `{ data, error, meta }` response shape.
- Request IDs for tracing.
- Input validation at the boundary.
- Pagination for lists.
- Idempotency keys for payments, registrations, and webhooks.
- Rate limits on authentication, contact, newsletter, and public write endpoints.

## 09 - Authentication & Roles

### Authentication

- Email/password authentication with Argon2id or scrypt hashing.
- Short-lived access token plus rotating refresh token, or secure server-side sessions.
- HttpOnly, Secure, SameSite cookies in production.
- Email verification before paid enrollment where appropriate.
- Password reset tokens with expiry and one-time use.
- OAuth providers can be added after the credential flow is stable.

### Roles

- `visitor`: public content only.
- `student`: enrolled content, progress, projects, and community participation.
- `mentor`: assigned program/community support permissions.
- `workshop_host`: workshop management and attendance permissions.
- `editor`: content management permissions.
- `moderator`: community moderation permissions.
- `admin`: operational access.
- `owner`: full system and billing authority.

Use least privilege and check authorization on the server for every protected resource.

## 10 - Payment Architecture

Use a PCI-compliant provider such as Stripe or Razorpay. Missing Manual must never receive or store raw card details.

### Payment flow

1. Client requests a checkout session from the API.
2. API validates product, price, availability, and user eligibility.
3. Provider-hosted checkout collects payment.
4. Provider webhook is verified using the signing secret.
5. API records the payment and grants an enrollment, registration, or order entitlement.
6. User receives confirmation and transactional notifications.

Support payment states: `created`, `pending`, `paid`, `failed`, `refunded`, `partially_refunded`, and `cancelled`.

All webhook handlers must be idempotent and auditable.

## 11 - Admin System

The admin system should be a protected operational application, not hidden controls inside public pages.

### Admin capabilities

- User search, status changes, role assignment, and support view.
- Program/module editing and publishing.
- Workshop scheduling, capacity, attendance, and waitlists.
- Project/community moderation.
- Contact inbox with assignment and status.
- Newsletter export and consent management.
- Product, inventory, order, and refund operations.
- Payment and webhook inspection.
- Analytics dashboard.
- Audit log search.

Every destructive or permission-changing action requires confirmation and creates an audit record.

## 12 - Content Management

Content should be stored separately from presentation so new domains can be added without new top-level routes.

### Content types

- Programs and modules.
- Build guides and equipment lists.
- Projects and build logs.
- Workshop descriptions and media.
- FAQs, announcements, and resource downloads.

### Publishing workflow

`draft -> review -> scheduled -> published -> archived`

Editors can draft and review. Only authorized publishers can make content public. Store revision history and author metadata.

## 13 - Workshop Management

### Required workflow

- Create workshop with date, time zone, location, audience, capacity, price, requirements, and host.
- Publish registration page.
- Accept registrations and optionally payments.
- Enforce capacity with a transaction-safe check.
- Maintain waitlist order.
- Send confirmation, reminder, change, and cancellation notifications.
- Record attendance and post-event feedback.
- Export participant and outcome reports.

Workshop times must be stored in UTC and displayed in the attendee's selected or detected time zone.

## 14 - Analytics

### Product events

- `hero_cta_clicked`
- `program_viewed`
- `signup_started`
- `signup_completed`
- `program_enrolled`
- `module_completed`
- `build_sequence_started`
- `build_sequence_completed`
- `project_created`
- `workshop_viewed`
- `workshop_registered`
- `newsletter_subscribed`
- `contact_submitted`
- `checkout_started`
- `payment_completed`

Track anonymous and authenticated identities carefully. Do not send passwords, payment data, private messages, or unnecessary personal data to analytics providers.

### Business metrics

- Visitor-to-signup conversion.
- Signup-to-first-build conversion.
- Program enrollment and completion.
- Workshop fill rate and attendance.
- Project creation and community participation.
- Revenue, refunds, and repeat purchase rate.
- Newsletter growth and unsubscribe rate.

## 15 - Notifications

### Channels

- Email for authentication, payments, workshops, and account changes.
- In-app notifications for community and project activity.
- Optional browser push after explicit consent.

### Required notifications

- Verify email.
- Welcome and first-build guidance.
- Password reset.
- Enrollment and payment receipt.
- Workshop registration, reminder, update, and cancellation.
- Waitlist promotion.
- Comment, mention, and moderation events.

Use a queue for delivery, retry transient failures, record provider IDs, and provide unsubscribe controls for marketing messages.

## 16 - Security

- TLS everywhere outside local development.
- Secure, HttpOnly, SameSite cookies.
- Argon2id or scrypt password hashing with unique salts.
- Rate limiting and account lockout/backoff for repeated login failures.
- Strict input validation and output encoding.
- Parameterized database queries.
- CSRF protection for cookie-authenticated mutations.
- Content Security Policy and secure headers.
- File upload MIME, size, extension, and malware checks.
- Server-side authorization on every protected endpoint.
- Secrets stored in environment or a secret manager.
- Dependency and container vulnerability scanning.
- Data retention and deletion procedures.
- Audit logging for admin and billing operations.

The current local SQLite MVP is suitable for development only. Production must use managed backups, restricted credentials, migrations, and a managed relational database.

## 17 - Testing

### Unit tests

- Password hashing and verification.
- Input validation.
- Pricing and entitlement rules.
- Progress calculations.
- Workshop capacity and waitlist ordering.

### API integration tests

- Register/login/logout.
- Unauthorized and role-restricted access.
- Contact and newsletter writes.
- Enrollment and workshop registration.
- Payment webhook idempotency.

### Frontend tests

- Login and sign-up states.
- Form error and success states.
- Route protection.
- Theme toggle.
- Responsive navigation.
- Reduced-motion assembly fallback.

### End-to-end tests

- New user signs up, enrolls, and reaches the dashboard.
- Existing user logs in and logs out.
- User registers for a workshop.
- Contact and newsletter submissions persist.
- Admin publishes content and moderates a post.

Run tests against an isolated test database. Never use production data in test runs.

## 18 - Deployment

### Environments

- Local development.
- Shared preview/staging.
- Production.

### Deployment requirements

- Build frontend assets with `npm run build`.
- Run database migrations before application rollout.
- Serve frontend through a CDN or static host.
- Run API as a managed process/container.
- Use managed PostgreSQL in production.
- Store uploads in object storage.
- Configure environment-specific secrets.
- Use rolling or blue/green deployment where possible.
- Keep a tested rollback version.

## 19 - Monitoring

### Service monitoring

- API uptime and health endpoint.
- Request rate, latency, and error rate.
- Database connections, query latency, storage, and backups.
- Queue depth and notification failure rate.
- Payment webhook success and retry rate.

### Product monitoring

- Signup and login failures.
- Enrollment and checkout drop-off.
- Workshop registration failures.
- Contact/newsletter submission failures.
- Frontend JavaScript errors and Core Web Vitals.

Use structured logs, request IDs, error tracking, uptime checks, and alerts with clear owners and runbooks.

## 20 - Production Launch Checklist

### Product

- [ ] Homepage explains the product within ten seconds.
- [ ] First program has real schedule, requirements, price, and outcome.
- [ ] Workshop inventory and capacity are verified.
- [ ] Contact, newsletter, and support ownership are assigned.
- [ ] No placeholder copy, fake metrics, or unverified partner claims remain.

### Engineering

- [ ] Production database is provisioned.
- [ ] Migrations run successfully from a clean database.
- [ ] Backups and restore procedure are tested.
- [ ] Authentication, authorization, password reset, and logout are tested.
- [ ] Payment webhooks are signed, idempotent, and monitored.
- [ ] Rate limiting, security headers, CSP, and CSRF protections are enabled.
- [ ] Upload limits and malware scanning are configured.
- [ ] Logs and error tracking contain no secrets or passwords.

### Quality

- [ ] Unit, integration, and end-to-end suites pass.
- [ ] Keyboard-only navigation works.
- [ ] Focus states and contrast meet WCAG AA targets.
- [ ] Reduced-motion behavior is verified.
- [ ] Mobile widths of 375px, 390px, and 430px are tested.
- [ ] Slow-network and offline error states are tested.
- [ ] Core Web Vitals meet the launch target.

### Operations

- [ ] Domain, TLS, DNS, and email sending are configured.
- [ ] Admin owners and escalation paths are documented.
- [ ] Privacy policy, terms, refund policy, and consent language are published.
- [ ] Support inbox and notification templates are tested.
- [ ] Monitoring alerts have been exercised.
- [ ] Rollback plan and launch-day checklist are approved.
- [ ] Post-launch review is scheduled for 24 hours and 7 days after release.
