import Anthropic from '@anthropic-ai/sdk'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: 'ANTHROPIC_API_KEY not configured' }, { status: 500 })
  }

  const body = (await request.json()) as {
    title?: unknown
    text?: unknown
    slideCount?: unknown
  }
  const { title, text, slideCount } = body

  if (!text || typeof text !== 'string') {
    return NextResponse.json({ error: 'text is required' }, { status: 400 })
  }

  const count =
    typeof slideCount === 'number' ? Math.min(10, Math.max(5, Math.round(slideCount))) : 7

  try {
    const client = new Anthropic()
    const message = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 2000,
      messages: [
        {
          role: 'user',
          content: `Extract ${count} key points from this article for an Instagram carousel.

Each slide needs:
- headline: punchy title, max 10 words
- body: 2-3 sentences explaining the key point
- imagePrompt: detailed DALL-E prompt for a complementary visual

Article title: ${typeof title === 'string' ? title : 'Untitled'}
Article text:
${text.slice(0, 6000)}

Respond ONLY with valid JSON:
{
  "slides": [
    { "headline": "...", "body": "...", "imagePrompt": "..." }
  ]
}`,
        },
      ],
    })

    const content = message.content[0]
    if (content.type !== 'text') {
      return NextResponse.json({ error: 'Unexpected response from Claude' }, { status: 500 })
    }

    const jsonMatch = content.text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      return NextResponse.json({ error: 'Failed to parse Claude response' }, { status: 500 })
    }
    const parsed = JSON.parse(jsonMatch[0]) as {
      slides: Array<{ headline: string; body: string; imagePrompt: string }>
    }
    if (!Array.isArray(parsed.slides) || parsed.slides.length === 0) {
      return NextResponse.json({ error: 'Claude returned no slides' }, { status: 500 })
    }
    return NextResponse.json(parsed)
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 })
  }
}
