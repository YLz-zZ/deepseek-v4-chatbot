import { useState } from 'react'
import { ChevronDown, Zap, Brain } from 'lucide-react'
import { useChatStore } from '../../store/chatStore'
import { MODELS, type ModelType } from '../../types'

export default function ModelSelector() {
  const selectedModel = useChatStore((s) => s.selectedModel)
  const setModel = useChatStore((s) => s.setModel)
  const [open, setOpen] = useState(false)

  const currentModel = MODELS.find((m) => m.id === selectedModel)

  const handleSelect = (model: ModelType) => {
    setModel(model)
    setOpen(false)
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs text-text-muted hover:text-text-secondary hover:bg-surface-hover transition-colors"
      >
        {selectedModel === 'deepseek-v4-flash' ? (
          <Zap size={13} className="text-yellow-500" />
        ) : (
          <Brain size={13} className="text-purple-400" />
        )}
        <span>{currentModel?.name || selectedModel}</span>
        <ChevronDown size={12} className="opacity-60" />
      </button>

      {/* 下拉菜单 */}
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute bottom-full mb-2 left-0 z-20 w-64 bg-surface-alt border border-border/50 rounded-xl shadow-2xl shadow-black/50 overflow-hidden animate-scale-in">
            {MODELS.map((model) => {
              const isActive = model.id === selectedModel
              return (
                <button
                  key={model.id}
                  onClick={() => handleSelect(model.id)}
                  className={`flex items-start gap-3 w-full px-4 py-3 text-left transition-colors ${
                    isActive
                      ? 'bg-surface-active text-text-primary'
                      : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {model.id === 'deepseek-v4-flash' ? (
                      <Zap size={15} className="text-yellow-500" />
                    ) : (
                      <Brain size={15} className="text-purple-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{model.name}</div>
                    <div className="text-xs text-text-muted mt-0.5">
                      {model.description}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
