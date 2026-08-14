import { closeMongoDB, connectMongoDB } from './mongodb.js'

try {
  await connectMongoDB()
  console.log('MongoDB test PASSED')
  await closeMongoDB()
} catch (error) {
  console.error('MongoDB test FAILED')
  console.error(error.message)
  process.exitCode = 1
}
