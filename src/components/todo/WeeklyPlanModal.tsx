'use client'

import { useEffect, useState } from 'react'
import type { WeeklyPlan, YearlyGoal } from '@/types/todo'
import { startOfWeek, endOfWeek, format } from 'date-fns'

interface Props {
  plan?: WeeklyPlan
  goals: YearlyGoal[]
  onSave: (data: Omit<WeeklyPlan, 'id' | 'progress' | 'createdAt' | 'updatedAt'>) => void
  onClose: () => void
}

function weekRange(dateStr: string) {
  const d = new Date(dateStr)
  return {
    start: format(startOfWeek(d, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
    end: format(endOfWeek(d, { weekStartsOn: 1 }), 'yyyy-MM-dd'),
  }
}

export default function WeeklyPlanModal({ plan, goals, onSave, onClose }: Props) {
  const today = new Date().toISOString().slice(0, 10)
  const defaultRange = weekRange(plan?.weekStart ?? today)

  const [title, setTitle] = useState(plan?.title ?? '')
  const [weekStart, setWeekStart] = useState(plan?.weekStart ?? defaultRange.start)
  const [weekEnd, setWeekEnd] = useState(plan?.weekEnd ?? defaultRange.end)
  const [startTime, setStartTime] = useState(plan?.startTime ?? '')
  const [endTime, setEndTime] = useState(plan?.endTime ?? '')
  const [yearlyGoalId, setYearlyGoalId] = useState(plan?.yearlyGoalId ?? '')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    onSave({
      title: title.trim(),
      weekStart,
      weekEnd,
      startTime: startTime || undefined,
      endTime: endTime || undefined,
      yearlyGoalId: yearlyGoalId || null,
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
        <h2 className="font-bold text-gray-800 mb-4">{plan ? '주간 계획 수정' : '주간 계획 추가'}</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">제목 *</label>
            <input
              autoFocus
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200"
              placeholder="이번 주 계획"
            />
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="text-xs text-gray-500 mb-1 block">시작일</label>
              <input
                type="date"
                value={weekStart}
                onChange={e => setWeekStart(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200"
              />
            </div>
            <div className="flex-1">
              <label className="text-xs text-gray-500 mb-1 block">종료일</label>
              <input
                type="date"
                value={weekEnd}
                onChange={e => setWeekEnd(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200"
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">1년 목표 연결</label>
            <select
              value={yearlyGoalId}
              onChange={e => setYearlyGoalId(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200 bg-white"
            >
              <option value="">연결 없음</option>
              {goals.map(g => (
                <option key={g.id} value={g.id}>{g.title}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="text-xs text-gray-500 mb-1 block">시작 시간</label>
              <input
                type="time"
                value={startTime}
                onChange={e => setStartTime(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200"
              />
            </div>
            <div className="flex-1">
              <label className="text-xs text-gray-500 mb-1 block">종료 시간</label>
              <input
                type="time"
                value={endTime}
                onChange={e => setEndTime(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-200"
              />
            </div>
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
