import { connectMongoDB } from '../mongodb.js'

export const REQUIRED_COLLECTIONS = [
  'users',
  'skills',
  'journeys',
  'modules',
  'lessons',
  'projects',
  'assessments',
  'user_skill_profiles',
  'enrollments',
  'progress',
  'lesson_progress',
]

const indexes = {
  users: [[{ email: 1 }, { unique: true }]],
  skills: [[{ slug: 1 }, { unique: true }]],
  journeys: [[{ slug: 1 }, { unique: true }]],
  modules: [[{ journeyId: 1, slug: 1 }, { unique: true }]],
  lessons: [[{ moduleId: 1, slug: 1 }, { unique: true }]],
  projects: [[{ journeyId: 1, moduleId: 1, slug: 1 }, { unique: true }]],
  assessments: [[{ journeyId: 1, skillSlug: 1 }]],
  user_skill_profiles: [[{ userId: 1, skillId: 1 }, { unique: true }]],
  enrollments: [[{ userId: 1, journeyId: 1 }]],
  progress: [[{ userId: 1, journeyId: 1, moduleId: 1 }, { unique: true }]],
  lesson_progress: [[{ userId: 1, lessonId: 1 }, { unique: true }]],
}

export async function ensureMongoFoundation() {
  const db = await connectMongoDB()
  const existing = new Set((await db.listCollections({}, { nameOnly: true }).toArray()).map(({ name }) => name))

  for (const name of REQUIRED_COLLECTIONS) {
    if (!existing.has(name)) await db.createCollection(name)
    for (const [keys, options] of indexes[name] || []) {
      await db.collection(name).createIndex(keys, options)
    }
  }

  return { db, collections: REQUIRED_COLLECTIONS, indexes }
}
