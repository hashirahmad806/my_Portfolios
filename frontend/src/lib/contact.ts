import { profile } from '../data/profile'

export type Enquiry = { need: 'Website' | 'AI agent' | 'Role'; name: string; email: string; message: string; honey: string }
export type Sent = { ok: true } | { ok: false; reason: string; mailto: string }

export async function sendContact(api: string, input: Enquiry, fetcher: typeof fetch = fetch): Promise<Sent> {
  const { need, name, email, message, honey } = input
  const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(`${need} enquiry from ${name}`)}&body=${encodeURIComponent(`${message}\n\nReply to: ${email}`)}`
  const failed = (reason = 'The message could not be sent.'): Sent => ({ ok: false, reason, mailto })

  try {
    const response = await fetcher(`${api}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, message: `[${need}] ${message}`, honey }),
      // the free backend can take a while to wake up
      signal: AbortSignal.timeout(20_000),
    })
    const body = await response.json()
    return response.ok && body?.success ? { ok: true } : failed(body?.message)
  } catch {
    return failed()
  }
}
