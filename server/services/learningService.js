import { connectMongoDB } from '../mongodb.js'
import { getAssessmentBySkill, getJourneyBySlug, getJourneyModules, getModuleProgress, getPublishedLessonsForModule, getUserSkillProfile, getLessonProgress, markModuleCompleted, updateModuleProgress } from '../repositories/learningRepository.js'
import { toObjectId } from '../repositories/mongoUtils.js'

const LEVELS = ['beginner', 'basic', 'intermediate', 'advanced']
const VALID_LEVELS = new Set(LEVELS)
const VALID_SOURCES = new Set(['self_report', 'assessment', 'manual'])

function levelRank(level) {
  return LEVELS.indexOf(level)
}

export function scoreAssessment(assessment, answers) {
  if (!assessment || !Array.isArray(assessment.questions) || !answers || typeof answers !== 'object') {
    const error = new Error('Assessment answers are invalid')
    error.status = 400
    error.code = 'VALIDATION_ERROR'
    throw error
  }

  const levels = assessment.questions.map((question) => {
    const answer = answers[question.id]
    const option = question.options?.find((candidate) => candidate.id === answer)
    if (!option || !VALID_LEVELS.has(option.level)) return null
    return option.level
  })
  if (levels.some((level) => !level)) {
    const error = new Error('Answer every assessment question')
    error.status = 400
    error.code = 'VALIDATION_ERROR'
    throw error
  }
  const average = levels.reduce((sum, level) => sum + levelRank(level), 0) / levels.length
  return LEVELS[Math.round(average)]
}

export async function saveSkillProfile(userId, skillId, level, source, confidence = 1) {
  if (!VALID_LEVELS.has(level) || !VALID_SOURCES.has(source) || typeof confidence !== 'number' || confidence < 0 || confidence > 1) {
    const error = new Error('Skill profile is invalid')
    error.status = 400
    error.code = 'VALIDATION_ERROR'
    throw error
  }
  const db = await connectMongoDB()
  const now = new Date()
  await db.collection('user_skill_profiles').updateOne(
    { userId: toObjectId(userId, 'userId'), skillId: toObjectId(skillId, 'skillId') },
    { $set: { level, source, confidence, assessedAt: source === 'assessment' ? now : undefined, updatedAt: now }, $setOnInsert: { createdAt: now } },
    { upsert: true },
  )
  return (await getUserSkillProfile(userId, skillId))[0]
}

export async function scoreAndSaveAssessment(userId, assessment, answers) {
  const level = scoreAssessment(assessment, answers)
  return { level, profile: await saveSkillProfile(userId, assessment.skillId, level, 'assessment', 1) }
}

export function deriveModuleStates(modules, progressByModule, profileBySkill) {
  const coreModules = modules.filter((module) => module.type === 'core').sort((left, right) => (left.order || 0) - (right.order || 0))
  let recommendationAssigned = false

  return modules.map((module) => {
    const progress = progressByModule.get(module._id)
    if (progress?.status === 'completed') return { module, state: 'completed', reason: 'You completed this module.' }
    if (progress?.status === 'skipped') return { module, state: 'skipped', reason: 'You chose to skip this module.' }

    const skillProfile = module.skillId ? profileBySkill.get(module.skillId) : null
    if (module.type === 'elective' && skillProfile && levelRank(skillProfile.level) >= levelRank('intermediate') && module.slug.includes('fundamentals')) {
      return { module, state: 'skipped', reason: `You can skip this because your current skill level is ${skillProfile.level}.` }
    }

    const prerequisites = Array.isArray(module.prerequisites) ? module.prerequisites : []
    const missingSkill = prerequisites.some((skillId) => {
      const profile = profileBySkill.get(skillId.toString())
      return !profile || levelRank(profile.level) < levelRank('intermediate')
    })
    if (missingSkill) return { module, state: 'locked', reason: 'Complete the prerequisite skill before starting this module.' }

    if (module.type === 'core') {
      const coreIndex = coreModules.findIndex((candidate) => candidate._id === module._id)
      const previous = coreModules[coreIndex - 1]
      const previousProgress = previous ? progressByModule.get(previous._id) : null
      if (previous && !['completed', 'skipped'].includes(previousProgress?.status)) {
        return { module, state: 'locked', reason: `Complete ${previous.title} first.` }
      }
    }

    if (!recommendationAssigned) {
      recommendationAssigned = true
      return { module, state: 'recommended', reason: 'Start here. This is the next module that matches your current path.' }
    }
    return { module, state: 'available', reason: module.type === 'core' ? 'Available next in your core journey.' : 'Unlocked by your current skill level.' }
  })
}

export function areRequiredLessonsComplete(lessons, progress) {
  return lessons.length > 0 && lessons.every((lesson) => progress.get(lesson._id)?.status === 'completed')
}

export async function buildPersonalizedPath(userId, journey) {
  const modules = await getJourneyModules(journey._id)
  const progress = await Promise.all(modules.map((module) => getModuleProgress(userId, journey._id, module._id)))
  const profiles = await getUserSkillProfile(userId)
  const profileBySkill = new Map(profiles.map((profile) => [profile.skillId, profile]))
  return deriveModuleStates(modules, new Map(modules.map((module, index) => [module._id, progress[index]])), profileBySkill)
}

export async function updateLessonAndModuleProgress(userId, lesson, update) {
  const { updateLessonProgress } = await import('../repositories/learningRepository.js')
  const lessonProgress = await updateLessonProgress(userId, lesson._id, { ...update, journeyId: lesson.journeyId, moduleId: lesson.moduleId })
  const publishedLessons = await getPublishedLessonsForModule(lesson.moduleId)
  const lessonStatuses = await Promise.all(publishedLessons.map((item) => getLessonProgress(userId, item._id)))
  const moduleCompleted = areRequiredLessonsComplete(publishedLessons, new Map(publishedLessons.map((item, index) => [item._id, lessonStatuses[index]])))
  const moduleProgress = moduleCompleted ? await markModuleCompleted(userId, lesson.journeyId, lesson.moduleId) : null
  const completedCount = lessonStatuses.filter((item) => item?.status === 'completed').length
  const progressPercent = publishedLessons.length ? Math.round((completedCount / publishedLessons.length) * 100) : 0
  const currentProgress = moduleCompleted
    ? moduleProgress
    : await updateModuleProgress(userId, lesson.journeyId, lesson.moduleId, { status: 'in_progress', progressPercent })
  return { lessonProgress, moduleProgress: currentProgress, moduleCompleted }
}

export async function getPersonalizedJourney(userId, slug) {
  const journey = await getJourneyBySlug(slug)
  if (!journey) return null
  return { journey, modules: await buildPersonalizedPath(userId, journey) }
}

export { getAssessmentBySkill }
