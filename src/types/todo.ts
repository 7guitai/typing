export type Priority = 'high' | 'medium' | 'low'

export type FilterStatus = 'all' | 'active' | 'completed'

export interface Tag {
  id: string
  name: string
  color: string
}

export interface Todo {
  id: string
  title: string
  description?: string
  completed: boolean
  priority: Priority
  dueDate?: string
  tags: string[]
  createdAt: string
  updatedAt: string
}

export interface FilterState {
  status: FilterStatus
  priority: Priority | 'all'
  tagId: string | 'all'
  searchQuery: string
}

export interface TodoStorage {
  todos: Todo[]
  tags: Tag[]
  version: number
}

export type CreateTodoInput = Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>
export type UpdateTodoInput = Partial<Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>>
