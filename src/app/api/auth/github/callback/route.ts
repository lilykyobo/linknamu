import { NextRequest, NextResponse } from 'next/server'
import { upsertUser } from '@/lib/db/users'
import { createSession } from '@/lib/session'

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code')
  if (!code) {
    return NextResponse.redirect(new URL('/login?error=no_code', request.url))
  }

  const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      client_id: process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
    }),
  })
  const tokenData = (await tokenRes.json()) as { access_token?: string }
  if (!tokenData.access_token) {
    return NextResponse.redirect(new URL('/login?error=token_exchange', request.url))
  }

  const userRes = await fetch('https://api.github.com/user', {
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
      Accept: 'application/vnd.github+json',
    },
  })
  if (!userRes.ok) {
    return NextResponse.redirect(new URL('/login?error=user_fetch', request.url))
  }
  const githubUser = (await userRes.json()) as { id: number; login: string; avatar_url: string }

  try {
    await upsertUser(githubUser.id, githubUser.login, githubUser.avatar_url)
  } catch (err) {
    console.error('[auth/callback] upsertUser failed:', err)
  }

  let token: string
  try {
    token = createSession({
      githubId: githubUser.id,
      username: githubUser.login,
      avatarUrl: githubUser.avatar_url,
    })
  } catch {
    return NextResponse.redirect(new URL('/login?error=config', request.url))
  }

  const appUrl = process.env.APP_URL ?? 'http://localhost:3000'
  const response = NextResponse.redirect(new URL('/board', appUrl))
  response.cookies.set('gh_session', token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: process.env.NODE_ENV === 'production',
  })
  return response
}
