import { NextResponse } from 'next/server'
import { renderSlide, type SlideData } from '@/lib/slideTemplate'

export async function POST(request: Request) {
  const body = (await request.json()) as { slides?: unknown }
  const { slides } = body

  if (!Array.isArray(slides) || slides.length === 0) {
    return NextResponse.json({ error: 'slides array is required' }, { status: 400 })
  }

  try {
    const pngs: string[] = []

    for (let i = 0; i < slides.length; i++) {
      const slide = { ...(slides[i] as SlideData) }

      if (slide.imageUrl && !slide.imageDataUrl) {
        try {
          const imgRes = await fetch(slide.imageUrl)
          if (imgRes.ok) {
            const contentType = imgRes.headers.get('content-type') ?? 'image/png'
            const imgBuf = await imgRes.arrayBuffer()
            const b64 = Buffer.from(imgBuf).toString('base64')
            slide.imageDataUrl = `data:${contentType};base64,${b64}`
          }
        } catch {
          console.warn(`[render] image fetch failed for slide ${i}, rendering without image`)
        }
      }

      const png = await renderSlide(slide, i)
      pngs.push(png)
    }

    return NextResponse.json({ pngs })
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 })
  }
}
