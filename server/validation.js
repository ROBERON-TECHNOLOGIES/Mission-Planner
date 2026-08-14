export class ValidationError extends Error {
  constructor(code, message, details = {}, status = 400) {
    super(message)
    this.code = code
    this.details = details
    this.status = status
  }
}

export function requiredString(value, field, { min = 1, max = 500 } = {}) {
  if (typeof value !== 'string') throw new ValidationError('VALIDATION_ERROR', 'Invalid request', { [field]: 'must be a string' })
  const trimmed = value.trim()
  if (trimmed.length < min || trimmed.length > max) {
    throw new ValidationError('VALIDATION_ERROR', 'Invalid request', { [field]: `must be between ${min} and ${max} characters` })
  }
  return trimmed
}

export function requiredEmail(value) {
  const email = requiredString(value, 'email', { max: 254 }).toLowerCase()
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    throw new ValidationError('VALIDATION_ERROR', 'Invalid request', { email: 'must be a valid email address' })
  }
  return email
}
