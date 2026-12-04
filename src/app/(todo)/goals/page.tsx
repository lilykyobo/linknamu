'use client'

import { useState } from 'react'
import { useTodoStore } from '@/store/todoStore'
import GoalModal from '@/components/todo/GoalModal'
import type { YearlyGoal } from '@/types/todo'

export default function GoalsPage() {
  const { goals, weeklyPlans, addGoal, updateGoal, deleteGoal } = useTodoStore()
  const [modal, setModal] = useState<{ open: boolean; goal?: YearlyGoal }>({ open: false })

  function planCount(goalId: string) {
    return weeklyPlans.filter(w => w.yearlyGoalId === goalId).length
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-800">1년 목표</h1>
        <button
          onClick={() => setModal({ open: true })}
          className="bg-orange-400 text-white text-sm font-medium px-4 py-2 rounded-xl hover:bg-orange-500"
        >
          + 추가
        </button>
      </div>

      {goals.length === 0 && (
        <p className="text-sm text-gray-400 text-center mt-20">아직 1년 목표가 없어요.</p>
      )}

      <div className="flex flex-col gap-3">
        {goals.map(goal => {
          const count = planCount(goal.id)
          return (
            <div key={goal.id} className="bg-white/80 rounded-2xl shadow-sm border border-orange-50 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-purple-50 text-purple-500 rounded px-1.5 py-0.5">{goal.year}</span>
                    <p className="font-semibold text-gray-800 text-sm">{goal.title}</p>
                  </div>
                  {goal.description && (
                    <p className="text-xs text-gray-500 mt-1 leading-relaxed">{goal.description}</p>
                  )}
                  <p className="text-xs text-gray-400 mt-1.5">주간 계획 {count}개 연결됨</p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => setModal({ open: true, goal })}
                    className="text-xs text-gray-400 hover:text-orange-500 px-2 py-1 rounded hover:bg-orange-50"
                  >
                    수정
                  </button>
                  <button
                    onClick={() => deleteGoal(goal.id)}
                    className="text-xs text-gray-400 hover:text-red-500 px-2 py-1 rounded hover:bg-red-50"
                  >
                    삭제
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {modal.open && (
        <GoalModal
          goal={modal.goal}
          onSave={data => {
            if (modal.goal) updateGoal(modal.goal.id, data)
            else addGoal(data)
          }}
          onClose={() => setModal({ open: false })}
        />
      )}
    </div>
  )
}
