'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Task, WeeklyPlan } from '@/types/todo'

interface Props {
  task: Task
  weeklyPlan?: WeeklyPlan
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
}

export default function TaskCard({ task, weeklyPlan, onEdit, onDelete }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white rounded-xl shadow-sm border border-orange-50 p-3 select-none group"
    >
      {/* 드래그 핸들 + 제목 */}
      <div className="flex items-start gap-2">
        <button
          {...attributes}
          {...listeners}
          className="mt-0.5 text-gray-300 hover:text-orange-300 cursor-grab active:cursor-grabbing shrink-0"
          aria-label="드래그"
        >
          ⠿
        </button>
        <p className="text-sm font-medium text-gray-800 leading-snug flex-1 break-words">{task.title}</p>
      </div>

      {/* 날짜 */}
      <p className="text-xs text-gray-400 mt-1 ml-6">{task.date}</p>

      {/* 주간 계획 태그 */}
      {weeklyPlan && (
        <span className="inline-block mt-1.5 ml-6 text-xs bg-orange-50 text-orange-500 rounded px-1.5 py-0.5">
          {weeklyPlan.title}
        </span>
      )}

      {/* 액션 버튼 */}
      <div className="flex gap-1 mt-2 ml-6 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onEdit(task)}
          className="text-xs text-gray-400 hover:text-orange-500 px-1.5 py-0.5 rounded hover:bg-orange-50"
        >
          수정
        </button>
        <button
          onClick={() => onDelete(task.id)}
          className="text-xs text-gray-400 hover:text-red-500 px-1.5 py-0.5 rounded hover:bg-red-50"
        >
          삭제
        </button>
      </div>
    </div>
  )
}
