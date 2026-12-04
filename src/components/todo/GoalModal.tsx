'use client'

import { useEffect, useState } from 'react'
import type { YearlyGoal } from '@/types/todo'

interface Props {
  goal?: YearlyGoal
  onSave: (data: Omit<YearlyGoal, 'id' | 'createdAt' | 'updatedAt'>) => void
  onClose: () => void
}

export default function GoalModal({ goal, onSave, onClose }: Props) {
  const [title, setTitle] = useState(goal?.title ?? '')
  const [description, setDescription] = useState(goal?.description ?? '')
  const [year, setYear] = useState(goal?.year ?? new Date().getFullYear())

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    onSave({ title: title.trim(), description, year })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
        <h2 className="font-bold text-gray-800 mb-4">{goal ? '1년 목표 수정' : '1년 목표 추가'}</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">제목 *</label>
            <input
              autoFocus
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200"
              placeholder="올해의 목표"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">설명</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={2}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200 resize-none"
              placeholder="선택 사항"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">연도</label>
            <input
              type="number"
              value={year}
              onChange={e => setYear(Number(e.target.value))}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200"
            />
          </div>
          <div className="flex gap-2 mt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-lg border border-gray-200 text-sm text-gray-500 hover:bg-gray-50"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="flex-1 py-2 rounded-lg bg-orange-400 text-white text-sm font-medium hover:bg-orange-500 disabled:opacity-40"
            >
              저장
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
