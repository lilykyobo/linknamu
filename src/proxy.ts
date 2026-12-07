import { NextRequest, NextResponse } from 'next/server'
import { verifySession } from '@/lib/session'

export function proxy(request: NextRequest) {
  const token = request.cookies.get('gh_session')?.value
  if (!token || !verifySession(token)) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/(board|weekly|goals)/:path*'],
}
