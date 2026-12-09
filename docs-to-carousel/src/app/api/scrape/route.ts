import { NextResponse } from 'next/server'
import * as cheerio from 'cheerio'

export async function POST(request: Request) {
  const body = (await request.json()) as { url?: unknown }
  const { url } = body

  if (!url || typeof url !== 'string') {
    return NextResponse.json({ error: 'url is required' }, { status: 400 })
  }

  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return NextResponse.json({ error: 'Invalid URL' }, { status: 400 })
  }

  try {
    const res = await fetch(parsed.toString(), {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; DocsToCarousel/1.0)' },
    })
    if (!res.ok) {
      return NextResponse.json(
        { error: `Fetch failed: HTTP ${res.status}` },
        { status: 500 }
      )
    }
    const html = await res.text()
    const $ = cheerio.load(html)
    $('nav, footer, script, style, header, aside, [role="banner"], [role="navigation"]').remove()
    const title = $('title').text().trim() || $('h1').first().text().trim() || 'Untitled'
    const text = $('body').text().replace(/\s+/g, ' ').trim().slice(0, 8000)
    return NextResponse.json({ title, text })
  } catch (err) {
    return NextResponse.json(
      { error: `Fetch error: ${(err as Error).message}` },
      { status: 500 }
    )
  }
}
