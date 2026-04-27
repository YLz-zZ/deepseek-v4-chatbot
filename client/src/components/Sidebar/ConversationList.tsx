import { useMemo } from 'react'
import { useChatStore } from '../../store/chatStore'
import ConversationItem from './ConversationItem'

function getTimeLabel(timestamp: number): string {
  const now = Date.now()
  const diff = now - timestamp
  const oneDay = 86400000

  if (diff < oneDay) return '今天'
  if (diff < 2 * oneDay) return '昨天'
  if (diff < 7 * oneDay) return '最近 7 天'
  return '更早'
}

export default function ConversationList() {
  const conversations = useChatStore((s) => s.conversations)
  const activeConversationId = useChatStore((s) => s.activeConversationId)
  const selectConversation = useChatStore((s) => s.selectConversation)
  const deleteConversation = useChatStore((s) => s.deleteConversation)

  const grouped = useMemo(() => {
    const groups: Record<string, typeof conversations> = {}
    for (const conv of conversations) {
      const label = getTimeLabel(conv.updatedAt)
      if (!groups[label]) groups[label] = []
      groups[label].push(conv)
    }
    return groups
  }, [conversations])

  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-text-muted">
        <p className="text-xs">暂无对话</p>
      </div>
    )
  }

  return (
    <div className="py-1">
      {Object.entries(grouped).map(([label, convs]) => (
        <div key={label}>
          <div className="px-5 py-2 text-[11px] font-medium text-text-muted tracking-wider uppercase">
            {label}
          </div>
          {convs.map((conv) => (
            <ConversationItem
              key={conv.id}
              conversation={conv}
              isActive={conv.id === activeConversationId}
              onSelect={() => selectConversation(conv.id)}
              onDelete={() => deleteConversation(conv.id)}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
