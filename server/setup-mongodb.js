import { closeMongoDB } from './mongodb.js'
import { ensureMongoFoundation } from './db/mongoFoundation.js'

try {
  const result = await ensureMongoFoundation()
  console.log(`MongoDB foundation checked: ${result.collections.length} collections.`)
} catch (error) {
  console.error('MongoDB setup failed:', error.message)
  process.exitCode = 1
} finally {
  await closeMongoDB()
}
