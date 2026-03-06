'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import {
  Todo,
  Tag,
  FilterState,
  TodoStorage,
  CreateTodoInput,
  UpdateTodoInput,
} from '@/types/todo'

const STORAGE_KEY = 'typing-app-todos'
const STORAGE_VERSION = 1

const DEFAULT_FILTER: FilterState = {
  status: 'all',
  priority: 'all',
  tagId: 'all',
  searchQuery: '',
}

const DEFAULT_TAGS: Tag[] = [
  { id: 'work', name: '仕事', color: 'bg-blue-500' },
  { id: 'personal', name: '個人', color: 'bg-green-500' },
  { id: 'urgent', name: '緊急', color: 'bg-red-500' },
]

function loadFromStorage(): TodoStorage {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { todos: [], tags: DEFAULT_TAGS, version: STORAGE_VERSION }
    const parsed = JSON.parse(raw) as TodoStorage
    return parsed
  } catch {
    return { todos: [], tags: DEFAULT_TAGS, version: STORAGE_VERSION }
  }
}

function saveToStorage(data: TodoStorage) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // localStorage unavailable
  }
}

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [tags, setTags] = useState<Tag[]>(DEFAULT_TAGS)
  const [filter, setFilterState] = useState<FilterState>(DEFAULT_FILTER)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
    const stored = loadFromStorage()
    setTodos(stored.todos)
    setTags(stored.tags)
  }, [])

  useEffect(() => {
    if (!isClient) return
    saveToStorage({ todos, tags, version: STORAGE_VERSION })
  }, [todos, tags, isClient])

  const setFilter = useCallback((partial: Partial<FilterState>) => {
    setFilterState(prev => ({ ...prev, ...partial }))
  }, [])

  const filteredTodos = useMemo(() => {
    return todos.filter(todo => {
      if (filter.status === 'active' && todo.completed) return false
      if (filter.status === 'completed' && !todo.completed) return false
      if (filter.priority !== 'all' && todo.priority !== filter.priority) return false
      if (filter.tagId !== 'all' && !todo.tags.includes(filter.tagId)) return false
      if (filter.searchQuery) {
        const q = filter.searchQuery.toLowerCase()
        const inTitle = todo.title.toLowerCase().includes(q)
        const inDesc = todo.description?.toLowerCase().includes(q) ?? false
        if (!inTitle && !inDesc) return false
      }
      return true
    })
  }, [todos, filter])

  const stats = useMemo(() => ({
    total: todos.length,
    active: todos.filter(t => !t.completed).length,
    completed: todos.filter(t => t.completed).length,
  }), [todos])

  const addTodo = useCallback((input: CreateTodoInput) => {
    const now = new Date().toISOString()
    const newTodo: Todo = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    }
    setTodos(prev => [newTodo, ...prev])
  }, [])

  const updateTodo = useCallback((id: string, input: UpdateTodoInput) => {
    setTodos(prev =>
      prev.map(t =>
        t.id === id ? { ...t, ...input, updatedAt: new Date().toISOString() } : t
      )
    )
  }, [])

  const deleteTodo = useCallback((id: string) => {
    setTodos(prev => prev.filter(t => t.id !== id))
  }, [])

  const toggleTodo = useCallback((id: string) => {
    setTodos(prev =>
      prev.map(t =>
        t.id === id
          ? { ...t, completed: !t.completed, updatedAt: new Date().toISOString() }
          : t
      )
    )
  }, [])

  const addTag = useCallback((name: string, color: string) => {
    const newTag: Tag = { id: crypto.randomUUID(), name, color }
    setTags(prev => [...prev, newTag])
  }, [])

  const deleteTag = useCallback((id: string) => {
    setTags(prev => prev.filter(t => t.id !== id))
    setTodos(prev =>
      prev.map(t => ({ ...t, tags: t.tags.filter(tid => tid !== id) }))
    )
  }, [])

  const clearCompleted = useCallback(() => {
    setTodos(prev => prev.filter(t => !t.completed))
  }, [])

  return {
    filteredTodos,
    allTodos: todos,
    tags,
    stats,
    filter,
    setFilter,
    addTodo,
    updateTodo,
    deleteTodo,
    toggleTodo,
    addTag,
    deleteTag,
    clearCompleted,
    isClient,
  }
}
