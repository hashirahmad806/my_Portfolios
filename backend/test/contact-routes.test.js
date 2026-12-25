const test = require('node:test')
const assert = require('node:assert/strict')
const express = require('express')
const mongoose = require('mongoose')

mongoose.set('bufferCommands', false) // no database: a route that reaches it fails at once

test('messages cannot be listed, changed or deleted over HTTP', async (t) => {
  const app = express()
  app.use('/api/contact', require('../routes/contact'))
  const server = app.listen(0)
  t.after(() => server.close())
  const base = `http://127.0.0.1:${server.address().port}/api/contact`

  for (const [method, path] of [['GET', ''], ['PATCH', '/abc/read'], ['DELETE', '/abc']]) {
    const res = await fetch(base + path, { method })
    assert.equal(res.status, 404, method)
  }
})
