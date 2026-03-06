import { Todo, Tag, FilterState } from '@/types/todo'
import TodoItem from './TodoItem'
import TodoEmptyState from './TodoEmptyState'

interface Props {
  todos: Todo[]
  allTodos: Todo[]
  tags: Tag[]
  filter: FilterState
  onToggle: (id: string) => void
  onEdit: (todo: Todo) => void
  onDelete: (id: string) => void
}

export default function TodoList({ todos, allTodos, tags, filter, onToggle, onEdit, onDelete }: Props) {
  const isFiltered =
    filter.status !== 'all' ||
    filter.priority !== 'all' ||
    filter.tagId !== 'all' ||
    filter.searchQuery !== ''

  if (todos.length === 0) {
    return <TodoEmptyState isFiltered={isFiltered && allTodos.length > 0} />
  }

  return (
    <div className="space-y-2">
      {todos.map(todo => (
        <TodoItem
          key={todo.id}
          todo={todo}
          tags={tags}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}
