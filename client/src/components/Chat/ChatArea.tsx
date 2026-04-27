import { useChatStore } from '../../store/chatStore'
import MessageList from './MessageList'
import WelcomeScreen from './WelcomeScreen'
import InputArea from '../Input/InputArea'
import { XCircle } from 'lucide-react'

export default function ChatArea() {
  const conversations = useChatStore((s) => s.conversations)
  const activeConversationId = useChatStore((s) => s.activeConversationId)
  const isStreaming = useChatStore((s) => s.isStreaming)
  const error = useChatStore((s) => s.error)
  const clearError = useChatStore((s) => s.clearError)

  const activeConversation = conversations.find(
    (c) => c.id === activeConversationId
  )

  const hasMessages = activeConversation && activeConversation.messages.length > 0

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* 错误提示 */}
      {error && (
        <div className="mx-4 mt-3 px-4 py-2.5 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center justify-between animate-fade-in">
          <span className="text-sm text-red-400">{error}</span>
          <button onClick={clearError} className="text-red-400 hover:text-red-300 ml-3 shrink-0">
            <XCircle size={16} />
          </button>
        </div>
      )}

      {/* 消息区域 或 欢迎界面 */}
      {hasMessages ? (
        <MessageList
          conversation={activeConversation}
          isStreaming={isStreaming}
        />
      ) : (
        <WelcomeScreen />
      )}

      {/* 底部输入区 */}
      <InputArea />
    </div>
  )
}
