import { connectMongoDB } from '../mongodb.js'
import { publicDocument, toObjectId } from './mongoUtils.js'

export async function findUserById(id) {
  const db = await connectMongoDB()
  return publicDocument(await db.collection('users').findOne({ _id: toObjectId(id, 'userId') }))
}

export async function findUserByEmail(email) {
  const db = await connectMongoDB()
  return publicDocument(await db.collection('users').findOne({ email: email.trim().toLowerCase() }))
}

export async function createUser(user) {
  const db = await connectMongoDB()
  const now = new Date()
  const result = await db.collection('users').insertOne({ ...user, email: user.email.trim().toLowerCase(), createdAt: now, updatedAt: now })
  return findUserById(result.insertedId)
}

export async function updateUser(id, updates) {
  const db = await connectMongoDB()
  await db.collection('users').updateOne({ _id: toObjectId(id, 'userId') }, { $set: { ...updates, updatedAt: new Date() } })
  return findUserById(id)
}
