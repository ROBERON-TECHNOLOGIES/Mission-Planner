# Current Database Schema

The local MVP uses SQLite and creates the following tables in `server/index.js` at startup:

| Table | Purpose | Current status |
| --- | --- | --- |
| `users` | Email/password identity, role, timestamps | Active |
| `sessions` | Revocable bearer sessions with expiry | Active; production session hardening remains |
| `newsletter_subscribers` | Newsletter email collection | Active |
| `contact_messages` | Contact form submissions and status | Active |
| `programs` | Public program records | Seeded with one development content record |
| `workshops` | Public workshop records | Structure exists; business workflow is not implemented |

## Access Points

- Schema creation and all SQL currently live in `server/index.js`.
- API handlers use parameterized statements through `DatabaseSync`.
- Frontend access is through `src/services/api.js`; components do not issue direct `fetch` calls.

## Production Migration Notes

- Move schema changes into numbered migrations before shared environments exist.
- Replace SQLite with managed PostgreSQL after the production schema and operational requirements are approved.
- Add foreign keys, UUID/opaque public IDs, UTC timestamps, audit fields, and soft-delete/status rules where product decisions require them.
- Do not add payment, order, inventory, membership, certificate, or moderation tables until the corresponding business rules are approved.
- Establish backups, restore testing, restricted credentials, and migration rollback procedures.
