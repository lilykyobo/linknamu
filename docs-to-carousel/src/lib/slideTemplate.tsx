import { readFileSync } from 'fs'
import { join } from 'path'
import satori from 'satori'
import { Resvg } from '@resvg/resvg-js'

export interface SlideData {
  headline: string
  body: string
  imagePrompt: string
  imageUrl?: string
  imageDataUrl?: string
}

const PALETTES = [
  { bg: '#0f172a', accent: '#6366f1', num: '#818cf8' },
  { bg: '#1e1b4b', accent: '#8b5cf6', num: '#a78bfa' },
  { bg: '#14532d', accent: '#22c55e', num: '#4ade80' },
  { bg: '#1e3a5f', accent: '#3b82f6', num: '#60a5fa' },
  { bg: '#7f1d1d', accent: '#ef4444', num: '#fca5a5' },
  { bg: '#1c1917', accent: '#f97316', num: '#fdba74' },
  { bg: '#042f2e', accent: '#14b8a6', num: '#5eead4' },
  { bg: '#1a1a2e', accent: '#e94560', num: '#ff6b8a' },
  { bg: '#0d1117', accent: '#58a6ff', num: '#79c0ff' },
  { bg: '#1f0a3c', accent: '#d946ef', num: '#e879f9' },
]

let fontBuffer: ArrayBuffer | null = null

function getFont(): ArrayBuffer {
  if (fontBuffer) return fontBuffer
  const buf = readFileSync(join(process.cwd(), 'public', 'fonts', 'inter.woff2'))
  fontBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer
  return fontBuffer
}

export async function renderSlide(slide: SlideData, index: number): Promise<string> {
  const font = getFont()
  const palette = PALETTES[index % PALETTES.length]!
  const hasImage = !!slide.imageDataUrl

  const element = (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: 1080,
        height: 1080,
        backgroundColor: palette.bg,
        padding: '72px 80px',
        fontFamily: 'Inter, sans-serif',
      }}
    >
      {/* Top accent bar */}
      <div
        style={{
          display: 'flex',
          width: 64,
          height: 5,
          backgroundColor: palette.accent,
          marginBottom: 36,
        }}
      />

      {/* Slide number */}
      <div
        style={{
          display: 'flex',
          fontSize: 22,
          fontWeight: 700,
          color: palette.num,
          letterSpacing: 6,
          marginBottom: 24,
        }}
      >
        {String(index + 1).padStart(2, '0')}
      </div>

      {/* Headline */}
      <div
        style={{
          display: 'flex',
          fontSize: hasImage ? 52 : 68,
          fontWeight: 700,
          color: '#ffffff',
          lineHeight: 1.2,
          marginBottom: 28,
          maxWidth: 920,
        }}
      >
        {slide.headline}
      </div>

      {/* Body */}
      <div
        style={{
          display: 'flex',
          fontSize: 26,
          color: 'rgba(255,255,255,0.75)',
          lineHeight: 1.65,
          maxWidth: 920,
          marginBottom: hasImage ? 32 : 0,
        }}
      >
        {slide.body}
      </div>

      {/* AI image */}
      {hasImage && (
        <div
          style={{
            display: 'flex',
            flex: 1,
            borderRadius: 16,
            overflow: 'hidden',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={slide.imageDataUrl}
            width={920}
            height={380}
            style={{ objectFit: 'cover', width: 920, height: 380, borderRadius: 16 }}
            alt=""
          />
        </div>
      )}

      {/* Bottom accent dot */}
      {!hasImage && (
        <div
          style={{
            display: 'flex',
            marginTop: 'auto',
            flexDirection: 'row',
            gap: 8,
          }}
        >
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: i === 0 ? palette.accent : 'rgba(255,255,255,0.2)',
              }}
            />
          ))}
        </div>
      )}
    </div>
  )

  const svg = await satori(element, {
    width: 1080,
    height: 1080,
    fonts: [
      {
        name: 'Inter',
        data: font,
        weight: 400,
        style: 'normal',
      },
      {
        name: 'Inter',
        data: font,
        weight: 700,
        style: 'normal',
      },
    ],
  })

  const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: 1080 } })
  const pngData = resvg.render()
  const pngBuffer = pngData.asPng()
  return `data:image/png;base64,${Buffer.from(pngBuffer).toString('base64')}`
}
