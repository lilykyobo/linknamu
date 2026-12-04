'use client'

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { Task, TaskStatus, WeeklyPlan, YearlyGoal } from '@/types/todo'

let _userId = 'anonymous'

export function initTodoStorage(userId: string) {
  _userId = userId
}

const userStorage = createJSONStorage(() => ({
  getItem: (_: string) => (typeof window === 'undefined' ? null : localStorage.getItem(`todo-${_userId}`)),
  setItem: (_: string, value: string) => { if (typeof window !== 'undefined') localStorage.setItem(`todo-${_userId}`, value) },
  removeItem: (_: string) => { if (typeof window !== 'undefined') localStorage.removeItem(`todo-${_userId}`) },
}))

interface TodoState {
  goals: YearlyGoal[]
  weeklyPlans: WeeklyPlan[]
  tasks: Task[]

  // YearlyGoal actions
  addGoal: (data: Omit<YearlyGoal, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateGoal: (id: string, data: Partial<Omit<YearlyGoal, 'id' | 'createdAt' | 'updatedAt'>>) => void
  deleteGoal: (id: string) => void

  // WeeklyPlan actions
  addWeeklyPlan: (data: Omit<WeeklyPlan, 'id' | 'progress' | 'createdAt' | 'updatedAt'>) => void
  updateWeeklyPlan: (id: string, data: Partial<Omit<WeeklyPlan, 'id' | 'progress' | 'createdAt' | 'updatedAt'>>) => void
  deleteWeeklyPlan: (id: string) => void

  // Task actions
  addTask: (data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateTask: (id: string, data: Partial<Omit<Task, 'id' | 'createdAt' | 'updatedAt'>>) => void
  setTaskStatus: (id: string, status: TaskStatus) => void
  deleteTask: (id: string) => void

  // Internal
  _recalcProgress: (weeklyPlanId: string) => void
}

function now() {
  return new Date().toISOString()
}

export const useTodoStore = create<TodoState>()(
  persist(
    (set, get) => ({
      goals: [],
      weeklyPlans: [],
      tasks: [],

      // --- YearlyGoal ---
      addGoal(data) {
        const goal: YearlyGoal = { ...data, id: crypto.randomUUID(), createdAt: now(), updatedAt: now() }
        set(s => ({ goals: [...s.goals, goal] }))
      },
      updateGoal(id, data) {
        set(s => ({
          goals: s.goals.map(g => g.id === id ? { ...g, ...data, updatedAt: now() } : g),
        }))
      },
      deleteGoal(id) {
        set(s => ({
          goals: s.goals.filter(g => g.id !== id),
          weeklyPlans: s.weeklyPlans.map(w =>
            w.yearlyGoalId === id ? { ...w, yearlyGoalId: null, updatedAt: now() } : w
          ),
        }))
      },

      // --- WeeklyPlan ---
      addWeeklyPlan(data) {
        const plan: WeeklyPlan = { ...data, id: crypto.randomUUID(), progress: 0, createdAt: now(), updatedAt: now() }
        set(s => ({ weeklyPlans: [...s.weeklyPlans, plan] }))
      },
      updateWeeklyPlan(id, data) {
        set(s => ({
          weeklyPlans: s.weeklyPlans.map(w => w.id === id ? { ...w, ...data, updatedAt: now() } : w),
        }))
        get()._recalcProgress(id)
      },
      deleteWeeklyPlan(id) {
        set(s => ({
          weeklyPlans: s.weeklyPlans.filter(w => w.id !== id),
          tasks: s.tasks.map(t =>
            t.weeklyPlanId === id ? { ...t, weeklyPlanId: null, updatedAt: now() } : t
          ),
        }))
      },

      // --- Task ---
      addTask(data) {
        const task: Task = { ...data, id: crypto.randomUUID(), createdAt: now(), updatedAt: now() }
        set(s => ({ tasks: [...s.tasks, task] }))
        if (data.weeklyPlanId) get()._recalcProgress(data.weeklyPlanId)
      },
      updateTask(id, data) {
        const prev = get().tasks.find(t => t.id === id)
        set(s => ({
          tasks: s.tasks.map(t => t.id === id ? { ...t, ...data, updatedAt: now() } : t),
        }))
        const affectedIds = new Set<string>()
        if (prev?.weeklyPlanId) affectedIds.add(prev.weeklyPlanId)
        if (data.weeklyPlanId) affectedIds.add(data.weeklyPlanId)
        affectedIds.forEach(planId => get()._recalcProgress(planId))
      },
      setTaskStatus(id, status) {
        const prev = get().tasks.find(t => t.id === id)
        set(s => ({
          tasks: s.tasks.map(t => t.id === id ? { ...t, status, updatedAt: now() } : t),
        }))
        if (prev?.weeklyPlanId) get()._recalcProgress(prev.weeklyPlanId)
      },
      deleteTask(id) {
        const prev = get().tasks.find(t => t.id === id)
        set(s => ({ tasks: s.tasks.filter(t => t.id !== id) }))
        if (prev?.weeklyPlanId) get()._recalcProgress(prev.weeklyPlanId)
      },

      // --- Progress calculation ---
      _recalcProgress(weeklyPlanId) {
        const linked = get().tasks.filter(t => t.weeklyPlanId === weeklyPlanId)
        const progress = linked.length === 0
          ? 0
          : Math.round((linked.filter(t => t.status === 'done').length / linked.length) * 100)
        set(s => ({
          weeklyPlans: s.weeklyPlans.map(w =>
            w.id === weeklyPlanId ? { ...w, progress, updatedAt: now() } : w
          ),
        }))
      },
    }),
    { name: 'todo-store', storage: userStorage }
  )
)
