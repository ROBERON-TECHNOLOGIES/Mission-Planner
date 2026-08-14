import { closeMongoDB, connectMongoDB } from './mongodb.js'

const demoLesson = {
  slug: 'how-this-journey-works-demo',
  title: 'Demo: How this journey works',
  description: 'A short orientation to moving through modules and projects at your own pace.',
  order: 1,
  type: 'theory',
  estimatedMinutes: 5,
  status: 'published',
  content: [
    { type: 'heading', text: 'Start with the next useful step.' },
    { type: 'paragraph', text: 'This demo lesson explains how the journey is organized. You will move through modules and projects based on what you already know and what you are ready to practice.' },
    { type: 'paragraph', text: 'The real curriculum will be reviewed and added by subject-matter experts. For now, this lesson exists only to verify the learner flow.' },
    { type: 'list', items: ['Open a lesson when it is available.', 'Save progress when you finish the work.', 'Use your path to decide what to do next.'] },
  ],
}

try {
  const db = await connectMongoDB()
  const journey = await db.collection('journeys').findOne({ slug: 'drone-engineering' })
  if (!journey) throw new Error('Drone Engineering journey not found')
  const module = await db.collection('modules').findOne({ journeyId: journey._id, type: 'core' }, { sort: { order: 1 } })
  if (!module) throw new Error('No core module found for the journey')

  const now = new Date()
  const result = await db.collection('lessons').updateOne(
    { moduleId: module._id, slug: demoLesson.slug },
    { $setOnInsert: { ...demoLesson, journeyId: journey._id, moduleId: module._id, createdAt: now }, $set: { updatedAt: now } },
    { upsert: true },
  )
  console.log(result.upsertedCount ? 'Demo lesson created.' : 'Demo lesson already exists; no content replaced.')
} catch (error) {
  console.error('Demo lesson seed failed:', error.message)
  process.exitCode = 1
} finally {
  await closeMongoDB()
}
