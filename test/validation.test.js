import test from 'node:test'
import assert from 'node:assert/strict'
import { requiredEmail, requiredString, ValidationError } from '../server/validation.js'

test('requiredEmail normalizes valid email addresses', () => {
  assert.equal(requiredEmail('  Builder@Example.com '), 'builder@example.com')
})

test('requiredEmail rejects malformed input with structured validation error', () => {
  assert.throws(() => requiredEmail('not-an-email'), (error) => {
    assert.equal(error instanceof ValidationError, true)
    assert.equal(error.code, 'VALIDATION_ERROR')
    assert.equal(error.details.email, 'must be a valid email address')
    return true
  })
})

test('requiredString enforces boundaries', () => {
  assert.equal(requiredString('  hello  ', 'message', { min: 2, max: 10 }), 'hello')
  assert.throws(() => requiredString('x', 'message', { min: 2 }), ValidationError)
})
