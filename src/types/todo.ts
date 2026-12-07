export type TaskStatus = 'todo' | 'doing' | 'done'

export interface YearlyGoal {
  id: string
  title: string
  description: string
  year: number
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
  createdAt: string
  updatedAt: string
}
