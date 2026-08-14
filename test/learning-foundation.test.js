import test from 'node:test'
import assert from 'node:assert/strict'
import { areRequiredLessonsComplete, deriveModuleStates, scoreAssessment } from '../server/services/learningService.js'
import { getAdjacentLessons } from '../src/content/lessonNavigation.js'

const assessment = {
  questions: [
    { id: 'q1', options: [{ id: 'beginner', level: 'beginner' }, { id: 'intermediate', level: 'intermediate' }] },
    { id: 'q2', options: [{ id: 'basic', level: 'basic' }, { id: 'advanced', level: 'advanced' }] },
  ],
}

test('assessment scoring uses deterministic option levels', () => {
  assert.equal(scoreAssessment(assessment, { q1: 'intermediate', q2: 'advanced' }), 'advanced')
  assert.equal(scoreAssessment(assessment, { q1: 'beginner', q2: 'basic' }), 'basic')
})

test('assessment scoring requires every valid answer', () => {
  assert.throws(() => scoreAssessment(assessment, { q1: 'beginner' }), /Answer every assessment question/)
})

test('core prerequisites lock later modules until the earlier module is complete', () => {
  const modules = [
    { _id: 'core-1', type: 'core', order: 1, title: 'Drone Fundamentals' },
    { _id: 'core-2', type: 'core', order: 2, title: 'Electronics for Drones' },
  ]
  const initial = deriveModuleStates(modules, new Map(), new Map())
  assert.equal(initial[0].state, 'recommended')
  assert.equal(initial[1].state, 'locked')
  assert.match(initial[1].reason, /Drone Fundamentals first/)

  const completed = deriveModuleStates(modules, new Map([['core-1', { status: 'completed' }]]), new Map())
  assert.equal(completed[0].state, 'completed')
  assert.equal(completed[1].state, 'recommended')
})

test('intermediate skill skips fundamentals without locking the next elective', () => {
  const modules = [
    { _id: 'core-1', type: 'core', order: 1, title: 'Drone Fundamentals' },
    { _id: 'fundamentals', type: 'elective', slug: 'programming-fundamentals', skillId: 'programming-skill', title: 'Programming Fundamentals' },
    { _id: 'intermediate', type: 'elective', slug: 'intermediate-drone-programming', skillId: 'intermediate-skill', title: 'Intermediate Drone Programming', prerequisites: ['programming-skill'] },
  ]
  const profiles = new Map([['programming-skill', { skillId: 'programming-skill', level: 'intermediate' }]])
  const path = deriveModuleStates(modules, new Map(), profiles)
  assert.equal(path[1].state, 'skipped')
  assert.match(path[1].reason, /skip this/)
  assert.equal(path[2].state, 'available')
  assert.match(path[2].reason, /current skill level/)
})

test('a module cannot complete without all published lessons completed', () => {
  const lessons = [{ _id: 'lesson-1' }, { _id: 'lesson-2' }]
  assert.equal(areRequiredLessonsComplete(lessons, new Map([['lesson-1', { status: 'completed' }]])), false)
  assert.equal(areRequiredLessonsComplete(lessons, new Map([['lesson-1', { status: 'completed' }], ['lesson-2', { status: 'completed' }]])), true)
})

test('lesson navigation finds previous and next lessons without crossing module boundaries', () => {
  const lessons = [{ _id: 'one' }, { _id: 'two' }, { _id: 'three' }]
  assert.deepEqual(getAdjacentLessons(lessons, 'two'), { index: 1, previous: lessons[0], next: lessons[2] })
  assert.equal(getAdjacentLessons(lessons, 'one').previous, null)
  assert.equal(getAdjacentLessons(lessons, 'three').next, null)
})
