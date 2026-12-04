import { NextResponse } from 'next/server'

export function GET() {
  const clientId = process.env.GITHUB_CLIENT_ID
  if (!clientId) {
    return NextResponse.json({ error: 'GITHUB_CLIENT_ID not set' }, { status: 500 })
  }

  const params = new URLSearchParams({
    client_id: clientId,
    scope: 'read:user',
  })

  return NextResponse.redirect(`https://github.com/login/oauth/authorize?${params}`)
}
