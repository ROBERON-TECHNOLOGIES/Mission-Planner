import { connectMongoDB } from '../mongodb.js'
import { publicDocument, toObjectId } from './mongoUtils.js'

export async function getSkills() {
  const db = await connectMongoDB()
  return (await db.collection('skills').find({}).sort({ name: 1 }).toArray()).map(publicDocument)
}

export async function getSkillBySlug(slug) {
  const db = await connectMongoDB()
  return publicDocument(await db.collection('skills').findOne({ slug }))
}

export async function getUserSkillProfile(userId, skillId) {
  const db = await connectMongoDB()
  const query = { userId: toObjectId(userId, 'userId') }
  if (skillId) query.skillId = toObjectId(skillId, 'skillId')
  return (await db.collection('user_skill_profiles').find(query).toArray()).map(publicDocument)
}

export async function listPublishedJourneys() {
  const db = await connectMongoDB()
  return (await db.collection('journeys').find({ status: 'published' }).sort({ title: 1 }).toArray()).map(publicDocument)
}

export async function getJourneyBySlug(slug) {
  const db = await connectMongoDB()
  return publicDocument(await db.collection('journeys').findOne({ slug }))
}

export async function getJourneyById(id) {
  const db = await connectMongoDB()
  return publicDocument(await db.collection('journeys').findOne({ _id: toObjectId(id, 'journeyId') }))
}

export async function getModuleById(id) {
  const db = await connectMongoDB()
  return publicDocument(await db.collection('modules').findOne({ _id: toObjectId(id, 'moduleId') }))
}

export async function getJourneyModules(journeyId) {
  const db = await connectMongoDB()
  return (await db.collection('modules').find({ journeyId: toObjectId(journeyId, 'journeyId') }).sort({ type: 1, order: 1 }).toArray()).map(publicDocument)
}

export async function getModuleByJourneyAndSlug(journeyId, moduleSlug) {
  const db = await connectMongoDB()
  return publicDocument(await db.collection('modules').findOne({ journeyId: toObjectId(journeyId, 'journeyId'), slug: moduleSlug }))
}

export async function getPublishedLessonsForModule(moduleId) {
  const db = await connectMongoDB()
  return (await db.collection('lessons').find({ moduleId: toObjectId(moduleId, 'moduleId'), status: 'published' }).sort({ order: 1 }).toArray()).map(publicDocument)
}

export async function getProjectsForModule(moduleId) {
  const db = await connectMongoDB()
  return (await db.collection('projects').find({ moduleId: toObjectId(moduleId, 'moduleId'), status: 'published' }).sort({ title: 1 }).toArray()).map(publicDocument)
}

export async function getLessonById(id, { publishedOnly = false } = {}) {
  const db = await connectMongoDB()
  const query = { _id: toObjectId(id, 'lessonId') }
  if (publishedOnly) query.status = 'published'
  return publicDocument(await db.collection('lessons').findOne(query))
}

export async function getLessonProgress(userId, lessonId) {
  const db = await connectMongoDB()
  return publicDocument(await db.collection('lesson_progress').findOne({ userId: toObjectId(userId, 'userId'), lessonId: toObjectId(lessonId, 'lessonId') }))
}

export async function getUserModuleLessonProgress(userId, moduleId) {
  const db = await connectMongoDB()
  return (await db.collection('lesson_progress').find({ userId: toObjectId(userId, 'userId'), moduleId: toObjectId(moduleId, 'moduleId') }).toArray()).map(publicDocument)
}

export async function updateLessonProgress(userId, lessonId, update) {
  const db = await connectMongoDB()
  const now = new Date()
  const status = update.status
  const values = {
    userId: toObjectId(userId, 'userId'),
    journeyId: toObjectId(update.journeyId, 'journeyId'),
    moduleId: toObjectId(update.moduleId, 'moduleId'),
    lessonId: toObjectId(lessonId, 'lessonId'),
    status,
    progressPercent: Number(update.progressPercent),
    updatedAt: now,
  }
  if (status === 'in_progress') values.startedAt = now
  if (status === 'completed') values.completedAt = now
  await db.collection('lesson_progress').updateOne(
    { userId: values.userId, lessonId: values.lessonId },
    { $set: values, $setOnInsert: { createdAt: now } },
    { upsert: true },
  )
  return getLessonProgress(userId, lessonId)
}

export async function getPublishedLessonsForJourney(journeyId) {
  const db = await connectMongoDB()
  return (await db.collection('lessons').find({ journeyId: toObjectId(journeyId, 'journeyId'), status: 'published' }).sort({ moduleId: 1, order: 1 }).toArray()).map(publicDocument)
}

export async function getJourneyAssessments(journeyId) {
  const db = await connectMongoDB()
  return (await db.collection('assessments').find({ journeyId: toObjectId(journeyId, 'journeyId') }).toArray()).map(publicDocument)
}

export async function getAssessmentById(id) {
  const db = await connectMongoDB()
  return publicDocument(await db.collection('assessments').findOne({ _id: toObjectId(id, 'assessmentId') }))
}

export async function getAssessmentBySkill(journeyId, skillSlug) {
  const db = await connectMongoDB()
  return publicDocument(await db.collection('assessments').findOne({ journeyId: toObjectId(journeyId, 'journeyId'), skillSlug }))
}

export async function getUserEnrollments(userId) {
  const db = await connectMongoDB()
  return (await db.collection('enrollments').find({ userId: toObjectId(userId, 'userId') }).toArray()).map(publicDocument)
}

export async function getEnrollment(userId, journeyId) {
  const db = await connectMongoDB()
  return publicDocument(await db.collection('enrollments').findOne({ userId: toObjectId(userId, 'userId'), journeyId: toObjectId(journeyId, 'journeyId') }))
}

export async function createEnrollment(userId, journeyId, accessType = 'free') {
  const db = await connectMongoDB()
  const now = new Date()
  await db.collection('enrollments').updateOne(
    { userId: toObjectId(userId, 'userId'), journeyId: toObjectId(journeyId, 'journeyId') },
    { $setOnInsert: { userId: toObjectId(userId, 'userId'), journeyId: toObjectId(journeyId, 'journeyId'), status: 'active', accessType, enrolledAt: now, completedAt: null } },
    { upsert: true },
  )
  return getEnrollment(userId, journeyId)
}

export async function getUserJourneyProgress(userId, journeyId) {
  const db = await connectMongoDB()
  return (await db.collection('progress').find({ userId: toObjectId(userId, 'userId'), journeyId: toObjectId(journeyId, 'journeyId') }).toArray()).map(publicDocument)
}

export async function getModuleProgress(userId, journeyId, moduleId) {
  const db = await connectMongoDB()
  return publicDocument(await db.collection('progress').findOne({ userId: toObjectId(userId, 'userId'), journeyId: toObjectId(journeyId, 'journeyId'), moduleId: toObjectId(moduleId, 'moduleId') }))
}

export async function markModuleCompleted(userId, journeyId, moduleId) {
  const db = await connectMongoDB()
  const now = new Date()
  const filter = { userId: toObjectId(userId, 'userId'), journeyId: toObjectId(journeyId, 'journeyId'), moduleId: toObjectId(moduleId, 'moduleId') }
  await db.collection('progress').updateOne(
    filter,
    { $set: { ...filter, status: 'completed', progressPercent: 100, completedAt: now, updatedAt: now }, $setOnInsert: { createdAt: now } },
    { upsert: true },
  )
  return getModuleProgress(userId, journeyId, moduleId)
}

export async function updateModuleProgress(userId, journeyId, moduleId, update) {
  const db = await connectMongoDB()
  const now = new Date()
  const status = update.status || 'in_progress'
  if (status === 'completed') {
    const error = new Error('Module completion is derived from completed lessons')
    error.status = 400
    error.code = 'MODULE_COMPLETION_DERIVED'
    throw error
  }
  const progressPercent = Math.max(0, Math.min(100, Number(update.progressPercent)))
  const values = { userId: toObjectId(userId, 'userId'), journeyId: toObjectId(journeyId, 'journeyId'), moduleId: toObjectId(moduleId, 'moduleId'), status, progressPercent, updatedAt: now }
  if (status === 'in_progress') values.startedAt = now
  if (status === 'completed') values.completedAt = now
  await db.collection('progress').updateOne({ userId: values.userId, journeyId: values.journeyId, moduleId: values.moduleId }, { $set: values, $setOnInsert: { createdAt: now } }, { upsert: true })
  return getModuleProgress(userId, journeyId, moduleId)
}
