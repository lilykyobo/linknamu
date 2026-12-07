import { createHmac, timingSafeEqual } from 'crypto'
import type { SessionPayload } from '@/types/auth'

function getSecret(): string | null {
  const s = process.env.SESSION_SECRET
  return s && s.length > 0 ? s : null
}

export function createSession(payload: SessionPayload): string {
  const secret = getSecret()
  if (!secret) throw new Error('SESSION_SECRET is not set')
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig = createHmac('sha256', secret).update(data).digest('base64url')
  return `${data}.${sig}`
}

export function verifySession(token: string): SessionPayload | null {
  try {
    const secret = getSecret()
    if (!secret) return null
    const dot = token.lastIndexOf('.')
    if (dot === -1) return null
    const data = token.slice(0, dot)
    const sig = token.slice(dot + 1)
    const expected = createHmac('sha256', secret).update(data).digest('base64url')
    const sigBuf = Buffer.from(sig)
    const expBuf = Buffer.from(expected)
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) return null
    return JSON.parse(Buffer.from(data, 'base64url').toString()) as SessionPayload
  } catch {
    return null
  }
}
