import { Bot } from 'lucide-react'
import clsx from 'clsx'
import type { Message } from '../../types'
import MarkdownRenderer from './MarkdownRenderer'

interface Props {
  message: Message
  isStreaming?: boolean
}

export default function MessageBubble({ message, isStreaming }: Props) {
  const isUser = message.role === 'user'

  return (
    <div
      className={clsx(
        'flex w-full animate-fade-in-up group',
        isUser ? 'justify-end' : 'justify-start'
      )}
    >
      <div className={clsx('flex gap-3 max-w-[78%] md:max-w-[70%]', isUser ? 'flex-row-reverse' : 'flex-row')}>
        {/* AI 头像 */}
        {!isUser && (
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent to-[#8b5cf6] flex items-center justify-center shrink-0 mt-1 shadow-sm shadow-accent/20">
            <Bot size={14} className="text-white" />
          </div>
        )}

        {/* 消息内容 */}
        <div className={clsx(isUser ? 'bubble-user' : 'bubble-assistant')}>
          {isUser ? (
            <p className="text-sm whitespace-pre-wrap leading-relaxed px-3.5 py-2.5">
              {message.content}
            </p>
          ) : (
            <div className="text-sm leading-relaxed px-3.5 py-2.5">
              {message.content ? (
                <MarkdownRenderer content={message.content} />
              ) : isStreaming ? (
                <span className="typing-cursor" />
              ) : null}
              {isStreaming && message.content && (
                <span className="typing-cursor" />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
