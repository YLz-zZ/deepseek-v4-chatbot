import { useEffect } from 'react'
import { useChatStore } from './store/chatStore'
import AppLayout from './components/Layout/AppLayout'
import ApiKeyModal from './components/Settings/ApiKeyModal'

export default function App() {
  const apiKey = useChatStore((s) => s.apiKey)

  // 如果没有 API Key，自动弹出配置弹窗
  // 如果有活跃对话但还没有创建新对话，确保有对话可显示
  useEffect(() => {
    const conversations = useChatStore.getState().conversations
    if (conversations.length === 0) {
      useChatStore.getState().createConversation()
    }
  }, [])

  return (
    <div className="h-screen w-screen overflow-hidden bg-surface dark">
      <AppLayout />
      {!apiKey && <ApiKeyModal />}
    </div>
  )
}
