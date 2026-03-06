interface Props {
  isFiltered: boolean
}

export default function TodoEmptyState({ isFiltered }: Props) {
  if (isFiltered) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p className="text-lg">条件に一致するタスクがありません</p>
        <p className="text-sm mt-1">フィルターを変更してみてください</p>
      </div>
    )
  }
  return (
    <div className="text-center py-12 text-gray-400">
      <p className="text-4xl mb-3">📝</p>
      <p className="text-lg font-medium">タスクがありません</p>
      <p className="text-sm mt-1">上のフォームからタスクを追加してください</p>
    </div>
  )
}
