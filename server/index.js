import { createServer } from 'node:http'
import { mkdirSync } from 'node:fs'
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'
import { requiredEmail, requiredString, ValidationError } from './validation.js'
import {
  createEnrollment,
  getAssessmentById,
  getJourneyAssessments,
  getJourneyById,
  getJourneyBySlug,
  getJourneyModules,
  getModuleByJourneyAndSlug,
  getModuleById,
  getLessonById,
  getPublishedLessonsForModule,
  getProjectsForModule,
  getModuleProgress,
  getUserModuleLessonProgress,
  getSkills,
  listPublishedJourneys,
  getUserEnrollments,
  getUserJourneyProgress,
  getUserSkillProfile,
  updateModuleProgress,
} from './repositories/learningRepository.js'
import { createUser, findUserByEmail } from './repositories/usersRepository.js'
import { getPersonalizedJourney, scoreAndSaveAssessment, updateLessonAndModuleProgress } from './services/learningService.js'

const serverDir = dirname(fileURLToPath(import.meta.url))
const dataDir = join(serverDir, 'data')
mkdirSync(dataDir, { recursive: true })

const databasePath = process.env.DATABASE_PATH || join(dataDir, 'missing-manual.sqlite')
mkdirSync(dirname(databasePath), { recursive: true })
const db = new DatabaseSync(databasePath)
db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    password_salt TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'student',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    subject TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS programs (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active'
  );

  CREATE TABLE IF NOT EXISTS workshops (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    audience TEXT NOT NULL,
    starts_at TEXT
  );
`)

// Keep existing local databases compatible with the expanded contact form.
for (const column of ['subject', 'phone']) {
  try {
    db.exec(`ALTER TABLE contact_messages ADD COLUMN ${column} TEXT NOT NULL DEFAULT ''`)
  } catch (error) {
    if (!String(error.message).toLowerCase().includes('duplicate column')) throw error
  }
}

db.prepare(`
  INSERT OR IGNORE INTO programs (id, title, description, status)
  VALUES (?, ?, ?, ?)
`).run(
  'drone-assembly-fundamentals',
  'Drone Assembly Fundamentals',
  'Build a flight-ready drone while learning the frame, power, electronics, GPS, and test loop.',
  'active',
)

const now = () => new Date().toISOString()
const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
}

const allowedOrigins = new Set(
  (process.env.ALLOWED_ORIGINS || 'http://127.0.0.1:5173,http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
)

function send(response, status, payload, request) {
  const origin = request?.headers.origin
  response.writeHead(status, {
    ...jsonHeaders,
    ...(origin && allowedOrigins.has(origin) ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {}),
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Request-Id': request?.requestId || 'unknown',
  })
  response.end(JSON.stringify(payload))
}

function fail(response, status, code, message, details, request) {
  return send(response, status, { error: { code, message, details: details || {} } }, request)
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let body = ''
    request.on('data', (chunk) => {
      body += chunk
      if (body.length > 100_000) reject(new ValidationError('PAYLOAD_TOO_LARGE', 'Request body is too large'))
    })
    request.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {})
      } catch {
        reject(new ValidationError('INVALID_JSON', 'Request body must be valid JSON'))
      }
    })
    request.on('error', reject)
  })
}

function hashPassword(password, salt) {
  return scryptSync(password, salt, 64).toString('hex')
}

if (process.env.NODE_ENV === 'development' && process.env.SEED_DEMO_USER === 'true') {
  const demoSalt = randomBytes(16).toString('hex')
  db.prepare(`
    INSERT OR IGNORE INTO users (id, name, email, password_hash, password_salt, role, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    'dev-demo-user',
    'Development User',
    'demo@example.invalid',
    hashPassword(randomBytes(18).toString('hex'), demoSalt),
    demoSalt,
    'student',
    now(),
  )
}

function makeUser(row) {
  return { id: row.id, name: row.name, email: row.email, role: row.role }
}

function issueSession(userId) {
  const token = randomBytes(32).toString('hex')
  const createdAt = now()
  const ttlDays = Number(process.env.SESSION_TTL_DAYS || 30)
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * ttlDays).toISOString()
  db.prepare('INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)')
    .run(token, userId, createdAt, expiresAt)
  return token
}

function authUser(request) {
  const token = request.headers.authorization?.replace(/^Bearer\s+/i, '')
  if (!token) return null
  return db.prepare(`
    SELECT users.id, users.name, users.email, users.role
    FROM sessions JOIN users ON users.id = sessions.user_id
    WHERE sessions.token = ? AND sessions.expires_at > ?
  `).get(token, now()) || null
}

async function requireLearningUser(request) {
  const authenticated = authUser(request)
  if (!authenticated) throw new ValidationError('UNAUTHORIZED', 'Authentication required', {}, 401)
  let user = await findUserByEmail(authenticated.email)
  if (!user) {
    try {
      user = await createUser({ externalId: authenticated.id, name: authenticated.name, email: authenticated.email, role: authenticated.role })
    } catch {
      user = await findUserByEmail(authenticated.email)
    }
  }
  if (!user) throw new ValidationError('USER_NOT_FOUND', 'Learning profile not found', {}, 404)
  return user
}

async function handle(request, response) {
  request.requestId = randomBytes(8).toString('hex')
  if (request.method === 'OPTIONS') return send(response, 204, {}, request)

  const url = new URL(request.url, 'http://localhost')
  const apiPath = url.pathname.startsWith('/api/v1/')
    ? url.pathname.slice('/api/v1'.length)
    : url.pathname.replace(/^\/api/, '') || '/'

  if (request.method === 'GET' && apiPath === '/health') {
    return send(response, 200, { ok: true, database: 'sqlite' }, request)
  }

  if (request.method === 'POST' && apiPath === '/auth/register') {
    const body = await readJson(request)
    const name = requiredString(body.name, 'name', { min: 2, max: 100 })
    const email = requiredEmail(body.email)
    const password = requiredString(body.password, 'password', { min: 8, max: 200 })

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email)
    if (existing) throw new ValidationError('EMAIL_EXISTS', 'An account with this email already exists')

    const id = `user-${randomBytes(8).toString('hex')}`
    const salt = randomBytes(16).toString('hex')
    db.prepare(`
      INSERT INTO users (id, name, email, password_hash, password_salt, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, name, email, hashPassword(password, salt), salt, now())
    const user = { id, name, email, role: 'student' }
    return send(response, 201, { user, token: issueSession(id) }, request)
  }

  if (request.method === 'POST' && apiPath === '/auth/login') {
    const body = await readJson(request)
    const email = requiredEmail(body.email)
    const password = requiredString(body.password, 'password', { min: 1, max: 200 })
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email)
    const valid = user && timingSafeEqual(
      Buffer.from(user.password_hash, 'hex'),
      Buffer.from(hashPassword(password, user.password_salt), 'hex'),
    )
    if (!valid) throw new ValidationError('INVALID_CREDENTIALS', 'Invalid email or password')
    return send(response, 200, { user: makeUser(user), token: issueSession(user.id) }, request)
  }

  if (request.method === 'POST' && apiPath === '/auth/logout') {
    const token = request.headers.authorization?.replace(/^Bearer\s+/i, '')
    if (token) db.prepare('DELETE FROM sessions WHERE token = ?').run(token)
    return send(response, 200, { ok: true }, request)
  }

  if (request.method === 'POST' && apiPath === '/newsletter') {
    const body = await readJson(request)
    const email = requiredEmail(body.email)
    db.prepare('INSERT OR IGNORE INTO newsletter_subscribers (email, created_at) VALUES (?, ?)').run(email, now())
    return send(response, 201, { ok: true, message: 'You are on the list.' }, request)
  }

  if (request.method === 'POST' && apiPath === '/contact') {
    const body = await readJson(request)
    const name = requiredString(body.name, 'name', { min: 2, max: 100 })
    const email = requiredEmail(body.email)
    const subject = requiredString(body.subject, 'subject', { min: 2, max: 200 })
    const phone = requiredString(body.phone, 'phone', { min: 7, max: 30 })
    const message = requiredString(body.message, 'message', { min: 10, max: 5000 })
    db.prepare('INSERT INTO contact_messages (name, email, subject, phone, message, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(name, email, subject, phone, message, now())
    return send(response, 201, { ok: true, message: 'Message received.' }, request)
  }

  if (request.method === 'GET' && apiPath === '/content') {
    return send(response, 200, {
      programs: db.prepare('SELECT id, title, description, status FROM programs ORDER BY title').all(),
      workshops: db.prepare('SELECT id, title, description, audience, starts_at FROM workshops ORDER BY starts_at').all(),
    }, request)
  }

  if (request.method === 'GET' && apiPath === '/me') {
    const user = authUser(request)
    return user ? send(response, 200, { user }, request) : fail(response, 401, 'UNAUTHORIZED', 'Authentication required', {}, request)
  }

  if (request.method === 'GET' && apiPath === '/journeys') {
    return send(response, 200, { journeys: await listPublishedJourneys() }, request)
  }

  const journeyMatch = apiPath.match(/^\/journeys\/([^/]+)$/)
  if (request.method === 'GET' && journeyMatch) {
    const journey = await getJourneyBySlug(journeyMatch[1])
    return journey ? send(response, 200, { journey }, request) : fail(response, 404, 'NOT_FOUND', 'Journey not found', {}, request)
  }

  const modulesMatch = apiPath.match(/^\/journeys\/([^/]+)\/modules$/)
  if (request.method === 'GET' && modulesMatch) {
    const journey = await getJourneyBySlug(modulesMatch[1])
    if (!journey) return fail(response, 404, 'NOT_FOUND', 'Journey not found', {}, request)
    return send(response, 200, { modules: await getJourneyModules(journey._id) }, request)
  }

  const moduleDetailMatch = apiPath.match(/^\/journeys\/([^/]+)\/modules\/([^/]+)$/)
  if (request.method === 'GET' && moduleDetailMatch) {
    const journey = await getJourneyBySlug(moduleDetailMatch[1])
    if (!journey) return fail(response, 404, 'NOT_FOUND', 'Journey not found', {}, request)
    const module = await getModuleByJourneyAndSlug(journey._id, moduleDetailMatch[2])
    if (!module) return fail(response, 404, 'NOT_FOUND', 'Module not found', {}, request)
    return send(response, 200, { module, lessons: await getPublishedLessonsForModule(module._id), projects: await getProjectsForModule(module._id) }, request)
  }

  const moduleLessonsMatch = apiPath.match(/^\/modules\/([^/]+)\/lessons$/)
  if (request.method === 'GET' && moduleLessonsMatch) {
    return send(response, 200, { lessons: await getPublishedLessonsForModule(moduleLessonsMatch[1]) }, request)
  }

  const lessonMatch = apiPath.match(/^\/lessons\/([^/]+)$/)
  if (request.method === 'GET' && lessonMatch) {
    const lesson = await getLessonById(lessonMatch[1], { publishedOnly: true })
    return lesson ? send(response, 200, { lesson }, request) : fail(response, 404, 'NOT_FOUND', 'Lesson not found', {}, request)
  }

  if (request.method === 'GET' && apiPath === '/assessments') {
    const journeyId = url.searchParams.get('journeyId')
    if (!journeyId) throw new ValidationError('VALIDATION_ERROR', 'journeyId is required', { journeyId: 'required' })
    return send(response, 200, { assessments: await getJourneyAssessments(journeyId) }, request)
  }

  const submitAssessmentMatch = apiPath.match(/^\/assessments\/([^/]+)\/submit$/)
  if (request.method === 'POST' && submitAssessmentMatch) {
    const user = await requireLearningUser(request)
    const assessment = await getAssessmentById(submitAssessmentMatch[1])
    if (!assessment) return fail(response, 404, 'NOT_FOUND', 'Assessment not found', {}, request)
    const body = await readJson(request)
    return send(response, 200, { result: await scoreAndSaveAssessment(user._id, assessment, body.answers) }, request)
  }

  if (request.method === 'GET' && apiPath === '/me/skills') {
    const user = await requireLearningUser(request)
    return send(response, 200, { skills: await getSkills(), profiles: await getUserSkillProfile(user._id) }, request)
  }

  if (request.method === 'GET' && apiPath === '/me/journeys') {
    const user = await requireLearningUser(request)
    return send(response, 200, { enrollments: await getUserEnrollments(user._id) }, request)
  }

  const moduleProgressReadMatch = apiPath.match(/^\/me\/modules\/([^/]+)\/progress$/)
  if (request.method === 'GET' && moduleProgressReadMatch) {
    const user = await requireLearningUser(request)
    const module = await getModuleById(moduleProgressReadMatch[1])
    if (!module) return fail(response, 404, 'NOT_FOUND', 'Module not found', {}, request)
    return send(response, 200, { progress: await getModuleProgress(user._id, module.journeyId, module._id), lessons: await getUserModuleLessonProgress(user._id, module._id) }, request)
  }

  const pathMatch = apiPath.match(/^\/me\/journeys\/([^/]+)\/path$/)
  if (request.method === 'GET' && pathMatch) {
    const user = await requireLearningUser(request)
    const journey = await getJourneyById(pathMatch[1])
    if (!journey) return fail(response, 404, 'NOT_FOUND', 'Journey not found', {}, request)
    return send(response, 200, await getPersonalizedJourney(user._id, journey.slug), request)
  }

  const enrollMatch = apiPath.match(/^\/me\/journeys\/([^/]+)\/enroll$/)
  if (request.method === 'POST' && enrollMatch) {
    const user = await requireLearningUser(request)
    const body = await readJson(request)
    const accessType = body.accessType || 'free'
    if (!['free', 'full_journey', 'module'].includes(accessType)) throw new ValidationError('VALIDATION_ERROR', 'Invalid access type', { accessType: 'unsupported value' })
    return send(response, 201, { enrollment: await createEnrollment(user._id, enrollMatch[1], accessType) }, request)
  }

  const progressMatch = apiPath.match(/^\/me\/journeys\/([^/]+)\/progress$/)
  if (request.method === 'GET' && progressMatch) {
    const user = await requireLearningUser(request)
    return send(response, 200, { progress: await getUserJourneyProgress(user._id, progressMatch[1]) }, request)
  }

  const moduleProgressMatch = apiPath.match(/^\/me\/journeys\/([^/]+)\/modules\/([^/]+)\/progress$/)
  if (request.method === 'PATCH' && moduleProgressMatch) {
    const user = await requireLearningUser(request)
    const body = await readJson(request)
    if (!['not_started', 'in_progress', 'completed', 'skipped'].includes(body.status)) throw new ValidationError('VALIDATION_ERROR', 'Invalid progress status', { status: 'unsupported value' })
    if (!Number.isFinite(Number(body.progressPercent)) || Number(body.progressPercent) < 0 || Number(body.progressPercent) > 100) throw new ValidationError('VALIDATION_ERROR', 'Invalid progress percentage', { progressPercent: 'must be between 0 and 100' })
    return send(response, 200, { progress: await updateModuleProgress(user._id, moduleProgressMatch[1], moduleProgressMatch[2], body) }, request)
  }

  const lessonProgressMatch = apiPath.match(/^\/me\/lessons\/([^/]+)\/progress$/)
  if (request.method === 'PATCH' && lessonProgressMatch) {
    const user = await requireLearningUser(request)
    const lesson = await getLessonById(lessonProgressMatch[1], { publishedOnly: true })
    if (!lesson) return fail(response, 404, 'NOT_FOUND', 'Lesson not found', {}, request)
    const body = await readJson(request)
    if (!['not_started', 'in_progress', 'completed', 'skipped'].includes(body.status)) throw new ValidationError('VALIDATION_ERROR', 'Invalid lesson progress status', { status: 'unsupported value' })
    if (!Number.isFinite(Number(body.progressPercent)) || Number(body.progressPercent) < 0 || Number(body.progressPercent) > 100) throw new ValidationError('VALIDATION_ERROR', 'Invalid lesson progress percentage', { progressPercent: 'must be between 0 and 100' })
    return send(response, 200, { result: await updateLessonAndModuleProgress(user._id, lesson, body) }, request)
  }

  return fail(response, 404, 'NOT_FOUND', 'Not found', {}, request)
}

const port = Number(process.env.PORT || 4000)
createServer((request, response) => {
  handle(request, response).catch((error) => {
    if (error instanceof ValidationError) {
      const status = error.status || (error.code === 'EMAIL_EXISTS' ? 409 : error.code === 'PAYLOAD_TOO_LARGE' ? 413 : error.code === 'INVALID_CREDENTIALS' ? 401 : 400)
      return fail(response, status, error.code, error.message, error.details, request)
    }
    if (error.status) {
      return fail(response, error.status, error.code || 'REQUEST_ERROR', error.message || 'Invalid request', {}, request)
    }
    console.error(`[${request.requestId || 'unknown'}]`, error)
    return fail(response, 500, 'INTERNAL_ERROR', 'Internal server error', {}, request)
  })
}).listen(port, '127.0.0.1', () => {
  console.log(`Missing Manual API running at http://127.0.0.1:${port}`)
})
