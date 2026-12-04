import { NextRequest, NextResponse } from 'next/server'

export function POST(request: NextRequest) {
  const appUrl = process.env.APP_URL ?? 'http://localhost:3000'
  const response = NextResponse.redirect(new URL('/login', appUrl), { status: 303 })
  response.cookies.set('gh_session', '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })
  return response
}
