import { useChatStore } from '../../store/chatStore'
import Sidebar from '../Sidebar/Sidebar'
import ChatArea from '../Chat/ChatArea'
import { Menu } from 'lucide-react'

export default function AppLayout() {
  const sidebarOpen = useChatStore((s) => s.sidebarOpen)
  const toggleSidebar = useChatStore((s) => s.toggleSidebar)

  return (
    <div className="flex h-full">
      {/* 移动端遮罩层 */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* 侧边栏 */}
      <div
        className={`
          fixed md:relative z-30 h-full
          transition-transform duration-300 ease-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:-translate-x-full'}
        `}
      >
        <Sidebar />
      </div>

      {/* 主区域 */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* 顶部栏（移动端显示菜单按钮） */}
        <div className="md:hidden flex items-center px-4 h-12 border-b border-border/50">
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg hover:bg-surface-hover transition-colors"
          >
            <Menu size={18} className="text-text-secondary" />
          </button>
        </div>

        <ChatArea />
      </div>
    </div>
  )
}
