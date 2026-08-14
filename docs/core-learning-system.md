# Core Learning System

**Status:** Content-delivery foundation; curriculum remains draft and requires subject-matter review.

## Content Hierarchy

```text
Journey
  -> Module
    -> Lesson and resources
      -> Project or practical task
        -> Lesson progress
          -> Module completion
```

Lessons and projects reference existing modules. They do not duplicate journey or module records.

## Lesson Model

The `lessons` collection supports `moduleId`, `title`, `slug`, `description`, `order`, `type`, `content`, `estimatedMinutes`, `status`, `createdAt`, and `updatedAt`.

Lesson types are `theory`, `practical`, `assessment`, and `project`. Only `published` lessons are returned to learners. No lesson content was fabricated in this pass.

## Project Model

The `projects` collection supports `journeyId`, `moduleId`, `title`, `slug`, `description`, `objectives`, `requirements`, `hardwareOptional`, `estimatedMinutes`, `status`, `createdAt`, and `updatedAt`.

Projects are content records only at this stage. Hardware remains optional, and no project instructions or purchase requirements were invented.

## Progress Model

The `lesson_progress` collection stores `userId`, `journeyId`, `moduleId`, `lessonId`, `status`, `progressPercent`, `startedAt`, `completedAt`, and `updatedAt`. A unique index prevents duplicate records for one user and lesson.

Lesson statuses are `not_started`, `in_progress`, `completed`, and `skipped`.

## API

Public published-content endpoints:

- `GET /api/v1/journeys/:slug/modules/:moduleSlug`
- `GET /api/v1/modules/:moduleId/lessons`
- `GET /api/v1/lessons/:lessonId`

Authenticated endpoints:

- `GET /api/v1/me/journeys/:journeyId/progress`
- `GET /api/v1/me/modules/:moduleId/progress`
- `PATCH /api/v1/me/lessons/:lessonId/progress`

User identity is derived from the existing authenticated session. Clients cannot supply another user's ID.

## Access Abstraction

`server/services/accessService.js` provides a small access decision boundary for `free`, `full_journey`, and `module` access types. It does not process payments or claim that any payment occurred. Published introductory content remains available while the final entitlement policy is still a product decision.

## Prerequisite and Completion Rules

- Core modules are sequenced by their existing `order`; later core modules are locked until the previous core module is completed or explicitly skipped.
- Skill-based foundational electives can be shown as skipped when the assessed skill is intermediate or advanced. This is derived state and does not erase the lesson/module record.
- Skill prerequisites must be demonstrated at the deterministic threshold before an elective is unlocked.
- A module is completed from lesson progress only when every published lesson in that module has `completed` status.
- Opening a lesson never creates completed progress.

## Known Limitations

- No lesson content is added automatically; the explicit demo seed is optional and generic.
- An explicit `npm run mongo:seed:demo-lesson` command can add one clearly marked generic demo lesson for flow testing without replacing existing records.
- Project retrieval is prepared at the repository level; project APIs and authoring workflow are intentionally deferred.
- Payment, subscriptions, store, certificates, community, workshops, and administration are not implemented.
- Mongo integration tests require an isolated test database; Atlas access was blocked in the local execution environment during the foundation pass.
