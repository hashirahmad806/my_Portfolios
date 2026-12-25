import { describe, it, expect } from 'vitest'
import { sendContact, type Enquiry } from '../../src/lib/contact'

const input: Enquiry = { need: 'Website', name: 'Sam', email: 'sam@example.com', message: 'We need a new site & soon.', honey: '' }
const reply = (status: number, body: unknown) => async () => new Response(JSON.stringify(body), { status })

describe('sendContact', () => {
  it('prefixes the need and posts JSON', async () => {
    let sent: any
    const result = await sendContact('/api', input, async (url, init) => {
      sent = { url, body: JSON.parse(init!.body as string) }
      return new Response(JSON.stringify({ success: true }), { status: 201 })
    })
    expect(result).toEqual({ ok: true })
    expect(sent.url).toBe('/api/contact')
    expect(sent.body.message).toBe('[Website] ' + input.message)
  })

  it('keeps the text in a mailto when the backend is down', async () => {
    const result = await sendContact('/api', input, async () => { throw new Error('down') })
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.mailto).toMatch(/^mailto:hashirahmad809@gmail\.com\?/)
      expect(decodeURIComponent(result.mailto)).toContain(input.message)
      expect(result.reason).toBeTruthy()
    }
  })

  it('passes the server reason through', async () => {
    const result = await sendContact('/api', input, reply(429, { success: false, message: 'Too many messages.' }))
    expect(result).toMatchObject({ ok: false, reason: 'Too many messages.' })
  })

  it('treats a non-JSON answer as a failure', async () => {
    const result = await sendContact('/api', input, async () => new Response('<html>', { status: 200 }))
    expect(result.ok).toBe(false)
  })
})
