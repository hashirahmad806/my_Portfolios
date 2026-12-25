const test = require('node:test')
const assert = require('node:assert/strict')
const { errorHandler } = require('../middleware/errorHandler')

const bodyFor = (env) => {
  const before = { ...process.env }
  delete process.env.VERCEL
  delete process.env.RENDER
  Object.assign(process.env, env)
  let body
  const res = { status() { return this }, json(sent) { body = sent } }
  const log = console.error
  console.error = () => {}
  errorHandler(new Error('boom'), {}, res, () => {})
  console.error = log
  process.env = before
  return body
}

test('a hosted server never sends error details, even left in development mode', () => {
  assert.equal(bodyFor({ NODE_ENV: 'development', VERCEL: '1' }).stack, undefined)
  assert.equal(bodyFor({ NODE_ENV: 'development', RENDER: 'true' }).stack, undefined)
})

test('details still show while developing on your own computer', () => {
  assert.match(bodyFor({ NODE_ENV: 'development' }).stack, /boom/)
})
