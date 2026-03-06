import type { Metadata } from 'next'
import TodoApp from '@/components/todo/TodoApp'

export const metadata: Metadata = {
  title: 'Todoリスト',
}

export default function TodoPage() {
  return (
    <main className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-2xl mx-auto">
        <TodoApp />
      </div>
    </main>
  )
}
