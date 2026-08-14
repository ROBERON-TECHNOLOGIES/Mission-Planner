import { ObjectId } from 'mongodb'

export function toObjectId(value, field = 'id') {
  if (value instanceof ObjectId) return value
  if (typeof value !== 'string' || !ObjectId.isValid(value)) {
    const error = new Error(`Invalid ${field}`)
    error.code = 'INVALID_ID'
    error.status = 400
    throw error
  }
  return new ObjectId(value)
}

export function publicDocument(document) {
  if (!document) return null
  return { ...document, _id: document._id?.toString(), userId: document.userId?.toString(), journeyId: document.journeyId?.toString(), moduleId: document.moduleId?.toString(), skillId: document.skillId?.toString() }
}
