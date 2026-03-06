interface Props {
  stats: { total: number; active: number; completed: number }
  onClearCompleted: () => void
}

export default function TodoHeader({ stats, onClearCompleted }: Props) {
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-3xl font-bold text-gray-800">Todoリスト</h1>
        {stats.completed > 0 && (
          <button
            onClick={onClearCompleted}
            className="text-sm text-red-500 hover:text-red-700 transition-colors"
          >
            完了済みを削除 ({stats.completed})
          </button>
        )}
      </div>
      <div className="flex gap-4 text-sm text-gray-500">
        <span>合計: <strong className="text-gray-700">{stats.total}</strong></span>
        <span>未完了: <strong className="text-blue-600">{stats.active}</strong></span>
        <span>完了: <strong className="text-green-600">{stats.completed}</strong></span>
      </div>
    </div>
  )
}
