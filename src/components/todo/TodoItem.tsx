'use client'

import { Todo, Tag } from '@/types/todo'

interface Props {
  todo: Todo
  tags: Tag[]
  onToggle: (id: string) => void
  onEdit: (todo: Todo) => void
  onDelete: (id: string) => void
}

const priorityConfig = {
  high: { label: '高', className: 'bg-red-100 text-red-700' },
  medium: { label: '中', className: 'bg-yellow-100 text-yellow-700' },
  low: { label: '低', className: 'bg-green-100 text-green-700' },
}

function isOverdue(dueDate: string, completed: boolean) {
  if (completed) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return new Date(dueDate) < today
}

export default function TodoItem({ todo, tags, onToggle, onEdit, onDelete }: Props) {
  const todayStr = new Date().toISOString().split('T')[0]
  const overdue = todo.dueDate ? isOverdue(todo.dueDate, todo.completed) : false
  const isDueToday = todo.dueDate === todayStr && !todo.completed

  const todoTags = tags.filter(t => todo.tags.includes(t.id))
  const priority = priorityConfig[todo.priority]

  function formatDate(dateStr: string) {
    const d = new Date(dateStr + 'T00:00:00')
    return d.toLocaleDateString('ja-JP', { month: 'short', day: 'numeric' })
  }

  return (
    <div className={`group flex items-start gap-3 p-4 bg-white rounded-xl border transition-all ${
      todo.completed ? 'border-gray-100 opacity-60' : 'border-gray-200 hover:border-blue-200 hover:shadow-sm'
    }`}>
      <button
        onClick={() => onToggle(todo.id)}
        className={`mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 transition-colors ${
          todo.completed
            ? 'bg-green-500 border-green-500'
            : 'border-gray-300 hover:border-blue-400'
        }`}
      >
        {todo.completed && (
          <svg className="w-full h-full text-white p-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-sm font-medium ${todo.completed ? 'line-through text-gray-400' : 'text-gray-800'}`}>
            {todo.title}
          </span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priority.className}`}>
            {priority.label}
          </span>
        </div>

        {todo.description && (
          <p className="text-xs text-gray-500 mt-0.5 truncate">{todo.description}</p>
        )}

        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
          {todo.dueDate && (
            <span className={`text-xs font-medium ${
              overdue ? 'text-red-500' : isDueToday ? 'text-orange-500' : 'text-gray-400'
            }`}>
              {overdue ? '⚠ ' : ''}{formatDate(todo.dueDate)}
              {isDueToday ? ' (今日)' : overdue ? ' (期限切れ)' : ''}
            </span>
          )}
          {todoTags.map(tag => (
            <span
              key={tag.id}
              className={`text-xs px-2 py-0.5 rounded-full text-white font-medium ${tag.color}`}
            >
              {tag.name}
            </span>
          ))}
        </div>
      </div>

      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
        <button
          onClick={() => onEdit(todo)}
          className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
          title="編集"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button
          onClick={() => onDelete(todo.id)}
          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          title="削除"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  )
}
