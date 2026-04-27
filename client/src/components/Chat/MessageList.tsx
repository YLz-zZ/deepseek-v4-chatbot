import { useEffect, useRef } from 'react'
import type { Conversation } from '../../types'
import MessageBubble from './MessageBubble'

interface Props {
  conversation: Conversation
  isStreaming: boolean
}

export default function MessageList({ conversation, isStreaming }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [conversation.messages.length, conversation.messages[conversation.messages.length - 1]?.content])

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="max-w-3xl mx-auto px-4 py-6 flex flex-col gap-4">
        {conversation.messages.map((msg, i) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            isStreaming={
              isStreaming &&
              i === conversation.messages.length - 1 &&
              msg.role === 'assistant'
            }
          />
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
