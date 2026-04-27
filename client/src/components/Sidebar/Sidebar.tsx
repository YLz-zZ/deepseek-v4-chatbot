import { useChatStore } from '../../store/chatStore'
import ConversationList from './ConversationList'
import { Plus, Key, PanelLeftClose } from 'lucide-react'
import { useState } from 'react'
import ApiKeyModal from '../Settings/ApiKeyModal'

export default function Sidebar() {
  const createConversation = useChatStore((s) => s.createConversation)
  const toggleSidebar = useChatStore((s) => s.toggleSidebar)
  const [showApiModal, setShowApiModal] = useState(false)

  return (
    <>
      <div className="w-60 h-full bg-surface-alt flex flex-col border-r border-border/50">
        {/* 顶部：新建对话 */}
        <div className="flex items-center justify-between px-3 py-3 border-b border-border/50">
          <button
            onClick={() => createConversation()}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-hover transition-colors text-sm"
          >
            <Plus size={16} />
            新对话
          </button>
          <button
            onClick={toggleSidebar}
            className="p-1.5 rounded-lg hover:bg-surface-hover text-text-muted hover:text-text-secondary transition-colors"
          >
            <PanelLeftClose size={16} />
          </button>
        </div>

        {/* 对话列表 */}
        <div className="flex-1 overflow-y-auto py-1">
          <ConversationList />
        </div>

        {/* 底部：设置按钮 */}
        <div className="px-2 py-2 border-t border-border/50">
          <button
            onClick={() => setShowApiModal(true)}
            className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-text-muted hover:text-text-secondary hover:bg-surface-hover transition-colors text-xs"
          >
            <Key size={14} />
            API 配置
          </button>
        </div>
      </div>

      {showApiModal && <ApiKeyModal onClose={() => setShowApiModal(false)} />}
    </>
  )
}
