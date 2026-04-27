import { useState, useRef, useCallback } from 'react'
import { Send, Square } from 'lucide-react'
import TextareaAutosize from 'react-textarea-autosize'
import { useChatStore } from '../../store/chatStore'
import ModelSelector from './ModelSelector'

export default function InputArea() {
  const [input, setInput] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const isStreaming = useChatStore((s) => s.isStreaming)
  const apiKey = useChatStore((s) => s.apiKey)
  const sendMessage = useChatStore((s) => s.sendMessage)
  const stopStreaming = useChatStore((s) => s.stopStreaming)

  const handleSend = useCallback(() => {
    const trimmed = input.trim()
    if (!trimmed || isStreaming) return

    if (!apiKey) {
      useChatStore.getState().setError?.('请先配置 API Key')
      setInput('')
      return
    }

    sendMessage(trimmed)
    setInput('')
  }, [input, isStreaming, apiKey, sendMessage])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="border-t border-border/50 bg-surface">
      <div className="max-w-3xl mx-auto px-4 py-3">
        {/* 模型选择器 */}
        <div className="flex items-center justify-between mb-2">
          <ModelSelector />
        </div>

        {/* 输入框区域 */}
        <div className="flex items-end gap-2 bg-surface-alt border border-border/50 rounded-2xl focus-within:border-border focus-within:bg-surface-hover transition-all px-4 py-2.5">
          <TextareaAutosize
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={'输入消息，Enter 发送，Shift+Enter 换行'}
            maxRows={6}
            disabled={isStreaming}
            className="flex-1 bg-transparent resize-none text-sm text-text-primary placeholder-text-muted/50 outline-none py-0.5 max-h-40"
          />

          {/* 发送/停止按钮 */}
          {isStreaming ? (
            <button
              onClick={stopStreaming}
              className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all active:scale-95"
            >
              <Square size={14} />
            </button>
          ) : (
            <button
              onClick={handleSend}
              disabled={!input.trim() || !apiKey}
              className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full bg-accent hover:bg-accent-hover disabled:bg-surface-hover disabled:text-text-muted text-white transition-all disabled:cursor-not-allowed active:scale-95"
            >
              <Send size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
