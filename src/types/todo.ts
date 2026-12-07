export type TaskStatus = 'todo' | 'doing' | 'done'

export interface YearlyGoal {
  id: string
  title: string
  description: string
  year: number
  userId?: string
  createdAt: string
  updatedAt: string
}

export interface WeeklyPlan {
  id: string
  title: string
  weekStart: string
  weekEnd: string
  startTime?: string
  endTime?: string
  yearlyGoalId: string | null
  progress: number
  userId?: string
  createdAt: string
  updatedAt: string
}

export interface Task {
  id: string
  title: string
  description: string
  date: string
  status: TaskStatus
  weeklyPlanId: string | null
  userId?: string
  createdAt: string
  updatedAt: string
}
