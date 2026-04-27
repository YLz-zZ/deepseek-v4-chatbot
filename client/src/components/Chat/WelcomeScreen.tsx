import { Sparkles, Zap, Brain, Code, MessageCircle } from 'lucide-react'
import { useChatStore } from '../../store/chatStore'

const suggestions = [
  { icon: Code, text: '用 Python 写一个快速排序', color: 'text-blue-400' },
  { icon: MessageCircle, text: '解释什么是 RESTful API', color: 'text-green-400' },
  { icon: Brain, text: '量子计算的基本原理', color: 'text-purple-400' },
  { icon: Zap, text: '帮我优化这段代码', color: 'text-yellow-400' },
]

export default function WelcomeScreen() {
  const sendMessage = useChatStore((s) => s.sendMessage)

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 select-none">
      {/* Logo */}
      <div className="relative mb-8">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent to-[#8b5cf6] flex items-center justify-center shadow-lg shadow-accent/20">
          <Sparkles size={28} className="text-white" />
        </div>
      </div>

      {/* 标题 */}
      <h1 className="text-xl font-semibold text-text-primary mb-1">
        有什么我可以帮助你的？
      </h1>
      <p className="text-sm text-text-secondary mb-10">
        DeepSeek AI 助手 · 选择模型开始对话
      </p>

      {/* 快捷提示 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-xl w-full">
        {suggestions.map(({ icon: Icon, text, color }) => (
          <button
            key={text}
            onClick={() => sendMessage(text)}
            className="flex items-center gap-3 px-4 py-3 rounded-xl bg-surface-alt border border-border/50 hover:border-border hover:bg-surface-hover text-text-secondary hover:text-text-primary text-sm transition-all group"
          >
            <Icon size={16} className={`${color} shrink-0`} />
            <span>{text}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
