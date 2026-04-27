import { create } from 'zustand'
import type { Conversation, Message, ModelType } from '../types'
import { streamChat } from '../services/api'

let abortController: AbortController | null = null

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // localStorage 满时静默失败
  }
}

interface ChatState {
  conversations: Conversation[]
  activeConversationId: string | null
  isStreaming: boolean
  error: string | null
  apiKey: string
  selectedModel: ModelType
  sidebarOpen: boolean

  createConversation: () => string
  deleteConversation: (id: string) => void
  selectConversation: (id: string) => void
  sendMessage: (content: string) => Promise<void>
  stopStreaming: () => void
  setApiKey: (key: string) => void
  setModel: (model: ModelType) => void
  toggleSidebar: () => void
  setError: (err: string | null) => void
  clearError: () => void
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: loadFromStorage<Conversation[]>('conversations', []),
  activeConversationId: loadFromStorage<string | null>('activeConversationId', null),
  isStreaming: false,
  error: null,
  apiKey: loadFromStorage<string>('apiKey', ''),
  selectedModel: loadFromStorage<ModelType>('selectedModel', 'deepseek-v4-flash'),
  sidebarOpen: true,

  createConversation: () => {
    const id = generateId()
    const conv: Conversation = {
      id,
      title: '新的对话',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      model: get().selectedModel,
    }
    set((s) => {
      const conversations = [conv, ...s.conversations]
      saveToStorage('conversations', conversations)
      saveToStorage('activeConversationId', id)
      return { conversations, activeConversationId: id }
    })
    return id
  },

  deleteConversation: (id) => {
    set((s) => {
      const conversations = s.conversations.filter((c) => c.id !== id)
      const activeConversationId =
        s.activeConversationId === id
          ? conversations[0]?.id || null
          : s.activeConversationId
      saveToStorage('conversations', conversations)
      saveToStorage('activeConversationId', activeConversationId)
      return { conversations, activeConversationId, error: null }
    })
  },

  selectConversation: (id) => {
    // 如果正在生成，先停止
    if (get().isStreaming) {
      get().stopStreaming()
    }
    saveToStorage('activeConversationId', id)
    set({ activeConversationId: id, error: null })
  },

  sendMessage: async (content) => {
    const { apiKey, selectedModel, activeConversationId, conversations } = get()

    if (!apiKey) {
      set({ error: '请先配置 API Key' })
      return
    }

    // 如果没有活跃对话，创建一个
    let convId = activeConversationId
    if (!convId) {
      convId = get().createConversation()
    }

    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content: content.trim(),
      createdAt: Date.now(),
      model: selectedModel,
    }

    const assistantMessage: Message = {
      id: generateId(),
      role: 'assistant',
      content: '',
      createdAt: Date.now(),
      model: selectedModel,
    }

    // 更新对话标题（用首条用户消息）
    set((s) => {
      const conversations = s.conversations.map((c) => {
        if (c.id !== convId) return c
        const title =
          c.messages.length === 0
            ? content.slice(0, 30) + (content.length > 30 ? '...' : '')
            : c.title
        return {
          ...c,
          title,
          messages: [...c.messages, userMessage, assistantMessage],
          updatedAt: Date.now(),
          model: selectedModel,
        }
      })
      saveToStorage('conversations', conversations)
      return { conversations, isStreaming: true, error: null }
    })

    // 构建发送给 API 的消息列表
    const state = get()
    const activeConv = state.conversations.find((c) => c.id === convId)
    if (!activeConv) return

    const apiMessages = activeConv.messages.map((m) => ({
      role: m.role,
      content: m.content,
    }))

    // 发起流式请求
    abortController = new AbortController()

    try {
      const generator = streamChat(
        apiMessages as any,
        selectedModel,
        apiKey,
        abortController.signal
      )

      for await (const chunk of generator) {
        if (chunk.error) {
          set({ error: chunk.error, isStreaming: false })
          // 移除空的助手消息
          set((s) => {
            const conversations = s.conversations.map((c) => {
              if (c.id !== convId) return c
              const msgs = c.messages.filter((m) => m.id !== assistantMessage.id)
              return { ...c, messages: msgs, updatedAt: Date.now() }
            })
            saveToStorage('conversations', conversations)
            return { conversations }
          })
          return
        }

        if (chunk.content) {
          // 追加内容到助手消息
          set((s) => {
            const conversations = s.conversations.map((c) => {
              if (c.id !== convId) return c
              const messages = c.messages.map((m) => {
                if (m.id === assistantMessage.id) {
                  return { ...m, content: m.content + chunk.content }
                }
                return m
              })
              return { ...c, messages, updatedAt: Date.now() }
            })
            saveToStorage('conversations', conversations)
            return { conversations }
          })
        }

        if (chunk.done) {
          break
        }
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        set({ error: err.message || '网络错误', isStreaming: false })
      }
    } finally {
      abortController = null
      set({ isStreaming: false })
    }
  },

  stopStreaming: () => {
    if (abortController) {
      abortController.abort()
      abortController = null
    }
    set({ isStreaming: false })
  },

  setApiKey: (key) => {
    saveToStorage('apiKey', key)
    set({ apiKey: key })
  },

  setModel: (model) => {
    saveToStorage('selectedModel', model)
    set({ selectedModel: model })
  },

  toggleSidebar: () => {
    set((s) => ({ sidebarOpen: !s.sidebarOpen }))
  },

  setError: (err) => {
    set({ error: err })
  },
  clearError: () => {
    set({ error: null })
  },
}))
