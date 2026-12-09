'use client'

import { useState } from 'react'

interface SlideContent {
  headline: string
  body: string
  imagePrompt: string
  imageUrl?: string
}

type Step = 'idle' | 'scraping' | 'extracting' | 'imaging' | 'rendering' | 'done' | 'error'

const LOADING_LABELS: Partial<Record<Step, string>> = {
  scraping: '웹 페이지 스크래핑 중…',
  extracting: 'Claude AI로 핵심 요점 추출 중…',
  imaging: 'DALL-E 3 이미지 생성 중…',
  rendering: '슬라이드 PNG 렌더링 중…',
}

export default function Home() {
  const [url, setUrl] = useState('')
  const [step, setStep] = useState<Step>('idle')
  const [error, setError] = useState('')
  const [pngs, setPngs] = useState<string[]>([])

  async function handleGenerate() {
    if (!url.trim()) return
    setStep('scraping')
    setError('')
    setPngs([])

    try {
      // 1. Scrape
      const scrapeRes = await fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })
      const scrapeData = (await scrapeRes.json()) as { title?: string; text?: string; error?: string }
      if (!scrapeRes.ok) throw new Error(scrapeData.error ?? 'Scrape failed')

      // 2. Extract
      setStep('extracting')
      const extractRes = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: scrapeData.title, text: scrapeData.text }),
      })
      const extractData = (await extractRes.json()) as { slides?: SlideContent[]; error?: string }
      if (!extractRes.ok) throw new Error(extractData.error ?? 'Extract failed')
      const slides = extractData.slides ?? []

      // 3. Generate images in parallel
      setStep('imaging')
      const slidesWithImages = await Promise.all(
        slides.map(async (slide) => {
          try {
            const imgRes = await fetch('/api/generate-image', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ prompt: slide.imagePrompt }),
            })
            if (imgRes.ok) {
              const { imageUrl } = (await imgRes.json()) as { imageUrl: string }
              return { ...slide, imageUrl }
            }
          } catch {
            // skip — render without image
          }
          return slide
        })
      )

      // 4. Render PNGs
      setStep('rendering')
      const renderRes = await fetch('/api/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slides: slidesWithImages }),
      })
      const renderData = (await renderRes.json()) as { pngs?: string[]; error?: string }
      if (!renderRes.ok) throw new Error(renderData.error ?? 'Render failed')

      setPngs(renderData.pngs ?? [])
      setStep('done')
    } catch (err) {
      setError((err as Error).message)
      setStep('error')
    }
  }

  async function handleDownloadZip() {
    try {
      const res = await fetch('/api/zip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pngs }),
      })
      if (!res.ok) {
        const data = (await res.json()) as { error?: string }
        setError(data.error ?? 'ZIP 생성 실패')
        return
      }
      const blob = await res.blob()
      const href = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = href
      a.download = 'carousel.zip'
      a.click()
      setTimeout(() => URL.revokeObjectURL(href), 10000)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  const isLoading = !['idle', 'done', 'error'].includes(step)

  return (
    <main className="min-h-screen bg-gray-950 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-2 tracking-tight">Docs → Instagram Carousel</h1>
        <p className="text-gray-400 mb-8 text-lg">
          URL을 입력하면 AI가 Instagram 캐러셀 슬라이드를 자동 생성합니다
        </p>

        <div className="flex gap-3 mb-6">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !isLoading && handleGenerate()}
            placeholder="https://example.com/article"
            className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
            disabled={isLoading}
          />
          <button
            onClick={handleGenerate}
            disabled={isLoading || !url.trim()}
            className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 rounded-xl font-semibold transition-colors whitespace-nowrap"
          >
            {isLoading ? '생성 중…' : '생성하기'}
          </button>
        </div>

        {isLoading && (
          <div className="flex items-center gap-3 mb-6 text-purple-400">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            <span>{LOADING_LABELS[step] ?? ''}</span>
          </div>
        )}

        {step === 'error' && (
          <div className="bg-red-950 border border-red-800 rounded-xl p-4 mb-6 text-red-300">
            오류: {error}
          </div>
        )}

        {pngs.length > 0 && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">미리보기 ({pngs.length}장)</h2>
              <button
                onClick={handleDownloadZip}
                className="bg-emerald-600 hover:bg-emerald-700 px-5 py-2 rounded-xl font-medium transition-colors flex items-center gap-2"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                ZIP 다운로드
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {pngs.map((png, i) => (
                <div key={i} className="rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/10">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={png}
                    alt={`슬라이드 ${i + 1}`}
                    className="w-full aspect-square object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
