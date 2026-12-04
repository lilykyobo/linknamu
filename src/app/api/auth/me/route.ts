import { NextRequest, NextResponse } from 'next/server'
import { verifySession } from '@/lib/session'

export function GET(request: NextRequest) {
  const token = request.cookies.get('gh_session')?.value
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const payload = verifySession(token)
  if (!payload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  return NextResponse.json(payload)
}
