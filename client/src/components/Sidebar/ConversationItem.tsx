import { useState } from 'react'
import { Trash2, MessageSquare } from 'lucide-react'
import clsx from 'clsx'
import type { Conversation } from '../../types'

interface Props {
  conversation: Conversation
  isActive: boolean
  onSelect: () => void
  onDelete: () => void
}

export default function ConversationItem({
  conversation,
  isActive,
  onSelect,
  onDelete,
}: Props) {
  const [showDelete, setShowDelete] = useState(false)

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    onDelete()
  }

  return (
    <div
      className={clsx(
        'group relative flex items-center gap-2.5 px-5 py-3 cursor-pointer transition-colors',
        isActive
          ? 'bg-surface-hover text-text-primary'
          : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary'
      )}
      onClick={onSelect}
      onMouseEnter={() => setShowDelete(true)}
      onMouseLeave={() => setShowDelete(false)}
    >
      {/* 选中指示条 */}
      {isActive && <div className="sidebar-indicator" />}

      <MessageSquare size={15} className="shrink-0 opacity-60" />
      <span className="flex-1 truncate text-sm">{conversation.title}</span>

      {/* 删除按钮 */}
      <button
        onClick={handleDelete}
        className={clsx(
          'p-1 rounded-md text-text-muted hover:text-red-400 hover:bg-red-500/10 transition-all',
          showDelete ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        )}
      >
        <Trash2 size={13} />
      </button>
    </div>
  )
}
