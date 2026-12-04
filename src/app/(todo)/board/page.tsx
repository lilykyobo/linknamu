'use client'

import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useTodoStore } from '@/store/todoStore'
import TaskCard from '@/components/todo/TaskCard'
import TaskModal from '@/components/todo/TaskModal'
import type { Task, TaskStatus, WeeklyPlan } from '@/types/todo'

const COLUMNS: { id: TaskStatus; label: string; color: string }[] = [
  { id: 'todo', label: 'Todo', color: 'bg-gray-100 text-gray-600' },
  { id: 'doing', label: 'Doing', color: 'bg-blue-50 text-blue-600' },
  { id: 'done', label: 'Done', color: 'bg-green-50 text-green-600' },
]

function Column({
  id,
  label,
  color,
  tasks,
  onAdd,
  onEdit,
  onDelete,
  weeklyPlanMap,
}: {
  id: TaskStatus
  label: string
  color: string
  tasks: Task[]
  onAdd: () => void
  onEdit: (t: Task) => void
  onDelete: (id: string) => void
  weeklyPlanMap: Record<string, WeeklyPlan>
}) {
  const { setNodeRef, isOver } = useDroppable({ id })

  return (
    <div
      ref={setNodeRef}
      className={[
        'flex-1 min-w-0 rounded-2xl p-4 flex flex-col gap-3 transition-colors',
        isOver ? 'bg-orange-50 ring-2 ring-orange-200' : 'bg-white/60',
      ].join(' ')}
    >
      <div className="flex items-center justify-between mb-1">
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${color}`}>
          {label} <span className="font-normal opacity-70">{tasks.length}</span>
        </span>
        <button
          onClick={onAdd}
          className="text-xs text-orange-400 hover:text-orange-600 font-medium"
        >
          + 추가
        </button>
      </div>
      <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
        <div className="flex flex-col gap-2 min-h-[80px]">
          {tasks.map(t => (
            <TaskCard
              key={t.id}
              task={t}
              weeklyPlan={t.weeklyPlanId ? weeklyPlanMap[t.weeklyPlanId] : undefined}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      </SortableContext>
    </div>
  )
}

export default function BoardPage() {
  const { tasks, weeklyPlans, addTask, updateTask, setTaskStatus, deleteTask } = useTodoStore()
  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [modal, setModal] = useState<{ open: boolean; task?: Task; defaultStatus?: TaskStatus }>({ open: false })
  const [dndError, setDndError] = useState<string | null>(null)

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  const weeklyPlanMap = Object.fromEntries(weeklyPlans.map(w => [w.id, w]))

  function handleDragStart({ active }: DragStartEvent) {
    const t = tasks.find(t => t.id === active.id)
    if (t) setActiveTask(t)
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveTask(null)
    if (!over) return
    const targetStatus = over.id as TaskStatus
    if (!['todo', 'doing', 'done'].includes(targetStatus)) return
    const task = tasks.find(t => t.id === active.id)
    if (!task) return
    if (task.status === targetStatus) return
    const originalStatus = task.status
    try {
      setTaskStatus(task.id, targetStatus)
      setDndError(null)
    } catch {
      setTaskStatus(task.id, originalStatus)
      setDndError('상태 변경에 실패했습니다. 다시 시도해 주세요.')
      setTimeout(() => setDndError(null), 3000)
    }
  }

  function openAdd(defaultStatus: TaskStatus = 'todo') {
    setModal({ open: true, defaultStatus })
  }

  function openEdit(task: Task) {
    setModal({ open: true, task })
  }

  return (
    <div>
      <h1 className="text-xl font-bold text-gray-800 mb-6">보드</h1>
      {dndError && (
        <div className="mb-4 px-4 py-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl">
          {dndError}
        </div>
      )}
      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="flex gap-4 items-start">
          {COLUMNS.map(col => (
            <Column
              key={col.id}
              id={col.id}
              label={col.label}
              color={col.color}
              tasks={tasks.filter(t => t.status === col.id)}
              onAdd={() => openAdd(col.id)}
              onEdit={openEdit}
              onDelete={deleteTask}
              weeklyPlanMap={weeklyPlanMap}
            />
          ))}
        </div>
        <DragOverlay>
          {activeTask && (
            <div className="bg-white rounded-xl shadow-lg border border-orange-100 p-3 w-64 opacity-90">
              <p className="text-sm font-medium text-gray-800">{activeTask.title}</p>
              <p className="text-xs text-gray-400 mt-1">{activeTask.date}</p>
            </div>
          )}
        </DragOverlay>
      </DndContext>

      {modal.open && (
        <TaskModal
          task={modal.task}
          weeklyPlans={weeklyPlans}
          defaultDate={new Date().toISOString().slice(0, 10)}
          onSave={data => {
            if (modal.task) {
              updateTask(modal.task.id, data)
            } else {
              addTask({ ...data, status: modal.defaultStatus ?? data.status })
            }
          }}
          onClose={() => setModal({ open: false })}
        />
      )}
    </div>
  )
}
