'use client'

import { FilterState, FilterStatus, Priority, Tag } from '@/types/todo'

interface Props {
  filter: FilterState
  tags: Tag[]
  setFilter: (partial: Partial<FilterState>) => void
}

const statusTabs: { value: FilterStatus; label: string }[] = [
  { value: 'all', label: '全て' },
  { value: 'active', label: '未完了' },
  { value: 'completed', label: '完了' },
]

const priorityOptions: { value: Priority | 'all'; label: string }[] = [
  { value: 'all', label: '全ての優先度' },
  { value: 'high', label: '高' },
  { value: 'medium', label: '中' },
  { value: 'low', label: '低' },
]

export default function TodoFilters({ filter, tags, setFilter }: Props) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-4 space-y-3">
      <div className="relative">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          value={filter.searchQuery}
          onChange={e => setFilter({ searchQuery: e.target.value })}
          placeholder="タスクを検索..."
          className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        {filter.searchQuery && (
          <button
            onClick={() => setFilter({ searchQuery: '' })}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        )}
      </div>

      <div className="flex gap-1 flex-wrap items-center">
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {statusTabs.map(tab => (
            <button
              key={tab.value}
              onClick={() => setFilter({ status: tab.value })}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                filter.status === tab.value
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select
          value={filter.priority}
          onChange={e => setFilter({ priority: e.target.value as Priority | 'all' })}
          className="px-2 py-1.5 border border-gray-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {priorityOptions.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>

        {tags.length > 0 && (
          <div className="flex gap-1 flex-wrap">
            <button
              onClick={() => setFilter({ tagId: 'all' })}
              className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${
                filter.tagId === 'all'
                  ? 'bg-gray-700 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              全タグ
            </button>
            {tags.map(tag => (
              <button
                key={tag.id}
                onClick={() => setFilter({ tagId: filter.tagId === tag.id ? 'all' : tag.id })}
                className={`px-2 py-1 rounded-full text-xs font-medium transition-colors ${
                  filter.tagId === tag.id
                    ? `${tag.color} text-white`
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {tag.name}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
