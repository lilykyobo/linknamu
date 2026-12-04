'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV = [
  { href: '/board', label: '보드' },
  { href: '/weekly', label: '주간 계획' },
  { href: '/goals', label: '1년 목표' },
]

export default function TodoLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(160deg,#fff8f0 0%,#fde8d0 55%,#fce4ec 100%)' }}>
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-orange-100">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center gap-6">
          <span className="font-bold text-orange-400 text-lg select-none">할 일 관리</span>
          <nav className="flex gap-1">
            {NAV.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={[
                  'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                  pathname === href
                    ? 'bg-orange-100 text-orange-600'
                    : 'text-gray-500 hover:text-gray-800 hover:bg-gray-100',
                ].join(' ')}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
    </div>
  )
}
