import { useState } from 'react'
import { Key, X, Eye, EyeOff } from 'lucide-react'
import { useChatStore } from '../../store/chatStore'

interface Props {
  onClose?: () => void
}

export default function ApiKeyModal({ onClose }: Props) {
  const savedKey = useChatStore((s) => s.apiKey)
  const setApiKey = useChatStore((s) => s.setApiKey)
  const [inputKey, setInputKey] = useState(savedKey)
  const [showKey, setShowKey] = useState(false)

  const handleSave = () => {
    const trimmed = inputKey.trim()
    if (!trimmed.startsWith('sk-')) {
      alert('API Key 格式有误，应以 sk- 开头')
      return
    }
    setApiKey(trimmed)
    onClose?.()
  }

  const handleClear = () => {
    setApiKey('')
    setInputKey('')
    onClose?.()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-surface-alt border border-border/50 rounded-2xl shadow-2xl shadow-black/40 w-[90vw] max-w-md p-6 animate-scale-in">
        {/* 标题 */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
              <Key size={18} className="text-accent" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-text-primary">
                API 配置
              </h2>
              <p className="text-xs text-text-secondary mt-0.5">
                输入你的 DeepSeek API Key
              </p>
            </div>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-surface-hover text-text-muted hover:text-text-secondary transition-colors"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* 输入框 */}
        <div className="relative mb-4">
          <input
            type={showKey ? 'text' : 'password'}
            value={inputKey}
            onChange={(e) => setInputKey(e.target.value)}
            placeholder="sk-..."
            className="w-full bg-surface border border-border/50 rounded-xl px-4 py-3 pr-10 text-sm text-text-primary placeholder-text-muted/50 outline-none focus:border-accent/50 transition-colors"
          />
          <button
            onClick={() => setShowKey(!showKey)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors"
          >
            {showKey ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>

        {/* 提示 */}
        <p className="text-xs text-text-muted mb-6 leading-relaxed">
          API Key 仅存储在本地浏览器中，不会上传到服务器。
          可以从{' '}
          <a
            href="https://platform.deepseek.com/api_keys"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline"
          >
            DeepSeek Platform
          </a>{' '}
          获取你的 API Key。
        </p>

        {/* 按钮 */}
        <div className="flex items-center justify-end gap-2">
          {savedKey && (
            <button
              onClick={handleClear}
              className="px-4 py-2 text-xs text-text-muted hover:text-red-400 transition-colors"
            >
              清除
            </button>
          )}
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs text-text-secondary hover:text-text-primary transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            disabled={!inputKey.trim()}
            className="px-5 py-2 bg-accent hover:bg-accent-hover disabled:bg-surface-hover disabled:text-text-muted text-white text-xs font-medium rounded-xl transition-all disabled:cursor-not-allowed active:scale-95"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  )
}
