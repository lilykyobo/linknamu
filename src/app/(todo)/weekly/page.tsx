'use client'

import { useState } from 'react'
import { useTodoStore } from '@/store/todoStore'
import WeeklyPlanModal from '@/components/todo/WeeklyPlanModal'
import type { WeeklyPlan } from '@/types/todo'

export default function WeeklyPage() {
  const { weeklyPlans, goals, tasks, addWeeklyPlan, updateWeeklyPlan, deleteWeeklyPlan } = useTodoStore()
  const [modal, setModal] = useState<{ open: boolean; plan?: WeeklyPlan }>({ open: false })

  const goalMap = Object.fromEntries(goals.map(g => [g.id, g]))

  function taskCount(planId: string) {
    return tasks.filter(t => t.weeklyPlanId === planId).length
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-800">주간 계획</h1>
        <button
          onClick={() => setModal({ open: true })}
          className="bg-orange-400 text-white text-sm font-medium px-4 py-2 rounded-xl hover:bg-orange-500"
        >
          + 추가
        </button>
      </div>

      {weeklyPlans.length === 0 && (
        <p className="text-sm text-gray-400 text-center mt-20">아직 주간 계획이 없어요.</p>
      )}

      <div className="flex flex-col gap-3">
        {weeklyPlans.map(plan => {
          const goal = plan.yearlyGoalId ? goalMap[plan.yearlyGoalId] : null
          const count = taskCount(plan.id)
          return (
            <div key={plan.id} className="bg-white/80 rounded-2xl shadow-sm border border-orange-50 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 text-sm">{plan.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {plan.weekStart} ~ {plan.weekEnd}
                    {(plan.startTime || plan.endTime) && (
                      <span className="ml-2 text-orange-400">
                        {plan.startTime ?? '--:--'} ~ {plan.endTime ?? '--:--'}
                      </span>
                    )}
                  </p>
                  {goal && (
                    <span className="inline-block mt-1 text-xs bg-purple-50 text-purple-500 rounded px-1.5 py-0.5">
                      {goal.title}
                    </span>
                  )}
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => setModal({ open: true, plan })}
                    className="text-xs text-gray-400 hover:text-orange-500 px-2 py-1 rounded hover:bg-orange-50"
                  >
                    수정
                  </button>
                  <button
                    onClick={() => deleteWeeklyPlan(plan.id)}
                    className="text-xs text-gray-400 hover:text-red-500 px-2 py-1 rounded hover:bg-red-50"
                  >
                    삭제
                  </button>
                </div>
              </div>

              {/* 진행률 */}
              <div className="mt-3">
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>진행률</span>
                  <span>{plan.progress}% ({count}개 할 일)</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-orange-400 rounded-full transition-all"
                    style={{ width: `${plan.progress}%` }}
                  />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {modal.open && (
        <WeeklyPlanModal
          plan={modal.plan}
          goals={goals}
          onSave={data => {
            if (modal.plan) updateWeeklyPlan(modal.plan.id, data)
            else addWeeklyPlan(data)
          }}
          onClose={() => setModal({ open: false })}
        />
      )}
    </div>
  )
}
