# MongoDB Learning Foundation

**Status:** Foundation implementation; not production-ready  
**Database:** `missing_manual` via the existing `MONGODB_URI` configuration

## Collections

- `users`: Mongo learning identity linked to the existing authenticated account by email and optional `externalId`.
- `skills`: skill definitions and slugs.
- `journeys`: learning journeys such as the existing Drone Engineering journey.
- `modules`: core/elective modules belonging to a journey.
- `lessons`: lesson content belonging to modules; only published content is learner-visible.
- `projects`: optional practical project definitions belonging to journeys/modules.
- `assessments`: draft assessment content associated with a journey and skill.
- `user_skill_profiles`: assessed/manual skill levels separate from module skip state.
- `enrollments`: free/full-journey/module enrollment foundation without payment behavior.
- `progress`: per-user, per-journey, per-module progress.
- `lesson_progress`: per-user lesson progress with a unique user/lesson record.

## Indexes

The repeatable `npm run mongo:setup` command creates or verifies:

- unique `users.email`
- unique `skills.slug`
- unique `journeys.slug`
- unique `modules.journeyId + slug`
- unique `lessons.moduleId + slug`
- unique `projects.journeyId + moduleId + slug`
- `assessments.journeyId + skillSlug`
- unique `user_skill_profiles.userId + skillId`
- `enrollments.userId + journeyId`
- unique `progress.userId + journeyId + moduleId`
- unique `lesson_progress.userId + lessonId`

No collections or documents are deleted by initialization.

## Data Relationships

- A journey contains modules through `modules.journeyId`.
- An elective module may reference a skill with `skillId` and prerequisite skill IDs.
- An assessment belongs to a journey and skill.
- A user skill profile belongs to a user and skill.
- An enrollment connects a user and journey.
- Progress connects a user, journey, and module.

## Data Access Layer

- `server/mongodb.js` owns the cached Mongo connection and close operation.
- `server/db/mongoFoundation.js` validates collections and indexes.
- `server/repositories/usersRepository.js` owns user reads/writes.
- `server/repositories/learningRepository.js` owns skills, journeys, modules, assessments, enrollments, and progress access.
- `server/services/learningService.js` owns deterministic scoring and personalized path decisions.

## API Endpoints

New clients should use `/api/v1`:

- `GET /api/v1/journeys`
- `GET /api/v1/journeys/:slug`
- `GET /api/v1/journeys/:slug/modules`
- `GET /api/v1/assessments?journeyId=:id`
- `POST /api/v1/assessments/:id/submit`
- `GET /api/v1/journeys/:slug/modules/:moduleSlug`
- `GET /api/v1/modules/:moduleId/lessons`
- `GET /api/v1/lessons/:lessonId`
- `GET /api/v1/me/skills`
- `GET /api/v1/me/journeys`
- `GET /api/v1/me/journeys/:journeyId/path`
- `POST /api/v1/me/journeys/:journeyId/enroll`
- `GET /api/v1/me/journeys/:journeyId/progress`
- `PATCH /api/v1/me/journeys/:journeyId/modules/:moduleId/progress`
- `GET /api/v1/me/modules/:moduleId/progress`
- `PATCH /api/v1/me/lessons/:lessonId/progress`

Existing SQLite API routes remain available and SQLite has not been migrated.

## Assessment Logic

Assessment answers are matched to the option IDs stored in the assessment document. The service validates that every question has a valid level, averages the deterministic level ranks, rounds to the nearest level, and upserts a `user_skill_profiles` document with `source: assessment`. The current content is draft educational content and is not claimed to be academically validated.

## Personalized Path Logic

The service derives each module state without permanently changing module data:

- `completed`: progress says completed.
- `skipped`: existing learner progress says skipped, or an assessed intermediate/advanced skill makes a fundamentals elective unnecessary.
- `locked`: a prerequisite skill is absent or below the required deterministic threshold.
- `recommended`: first eligible next step or the next step after a completed module.
- `available`: eligible but not the immediate recommendation.

The rules are intentionally simple and explainable. They are not an AI recommendation engine.

## Remaining Limitations

- Mongo authentication uses the existing SQLite bearer session as the integration boundary; session hardening remains a separate security phase.
- No payments, entitlements, pricing, inventory, commerce, certificates, moderation, or admin behavior is implemented.
- Existing seed scripts preserve records but still require an explicit review/versioning process for curriculum changes.
- Mongo connectivity requires a configured environment and was not claimed as production-ready here.
- Automated Mongo integration tests need an isolated test database or approved Mongo test service; no production data should be used in tests.
