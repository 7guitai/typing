'use client'

import { useState } from 'react'
import { Todo } from '@/types/todo'
import { useTodos } from '@/hooks/useTodos'
import TodoHeader from './TodoHeader'
import TodoInput from './TodoInput'
import TodoFilters from './TodoFilters'
import TodoList from './TodoList'
import TodoEditModal from './TodoEditModal'

export default function TodoApp() {
  const {
    filteredTodos,
    allTodos,
    tags,
    stats,
    filter,
    setFilter,
    addTodo,
    updateTodo,
    deleteTodo,
    toggleTodo,
    addTag,
    clearCompleted,
    isClient,
  } = useTodos()

  const [editingTodo, setEditingTodo] = useState<Todo | null>(null)

  if (!isClient) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <>
      <TodoHeader stats={stats} onClearCompleted={clearCompleted} />
      <TodoInput tags={tags} onAdd={addTodo} />
      <TodoFilters filter={filter} tags={tags} setFilter={setFilter} />
      <TodoList
        todos={filteredTodos}
        allTodos={allTodos}
        tags={tags}
        filter={filter}
        onToggle={toggleTodo}
        onEdit={setEditingTodo}
        onDelete={deleteTodo}
      />
      <TodoEditModal
        todo={editingTodo}
        tags={tags}
        onSave={updateTodo}
        onClose={() => setEditingTodo(null)}
        onAddTag={addTag}
      />
    </>
  )
}
