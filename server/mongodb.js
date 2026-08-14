import { MongoClient } from 'mongodb'

const databaseName = 'missing_manual'
let client
let database

export async function connectMongoDB() {
  if (database) return database
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI is not set')
  client = new MongoClient(uri)
  await client.connect()
  database = client.db(databaseName)
  await database.command({ ping: 1 })
  return database
}

export async function closeMongoDB() {
  if (client) await client.close()
  client = undefined
  database = undefined
}

export { databaseName }
