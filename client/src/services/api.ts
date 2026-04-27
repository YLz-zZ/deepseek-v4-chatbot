import type { Message, ModelType, StreamChunk } from '../types'

/**
 * 创建 SSE 流式聊天请求
 * 返回一个可异步迭代的 StreamChunk 生成器
 */
export async function* streamChat(
  messages: Message[],
  model: ModelType,
  apiKey: string,
  signal?: AbortSignal
): AsyncGenerator<StreamChunk> {
  const response = await fetch('/api/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, model, apiKey }),
    signal,
  })

  if (!response.ok) {
    const errBody = await response.text().catch(() => 'Unknown error')
    yield { content: '', done: true, error: `请求失败 (${response.status}): ${errBody}` }
    return
  }

  const reader = response.body?.getReader()
  if (!reader) {
    yield { content: '', done: true, error: '响应体为空' }
    return
  }

  const decoder = new TextDecoder()
  let buffer = ''

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })

      // 按行分割处理 SSE 数据
      const lines = buffer.split('\n')
      // 最后一个元素可能不完整，保留到下次
      buffer = lines.pop() || ''

      for (const line of lines) {
        const trimmed = line.trim()

        // 跳过空行和注释行
        if (!trimmed || trimmed.startsWith(':')) continue

        // 检查是否为 data: 开头
        if (trimmed.startsWith('data: ')) {
          const data = trimmed.slice(6)

          // 结束标记
          if (data === '[DONE]') {
            yield { content: '', done: true }
            return
          }

          try {
            const parsed = JSON.parse(data)
            const delta = parsed.choices?.[0]?.delta?.content
            if (delta) {
              yield { content: delta, done: false }
            }

            // 检查 finish_reason
            if (parsed.choices?.[0]?.finish_reason === 'stop') {
              yield { content: '', done: true }
              return
            }
          } catch {
            // JSON 解析失败，跳过该行
            continue
          }
        }
      }
    }

    // 处理 buffer 中剩余的数据
    if (buffer.trim() && buffer.startsWith('data: ')) {
      const data = buffer.slice(6).trim()
      if (data !== '[DONE]') {
        try {
          const parsed = JSON.parse(data)
          const delta = parsed.choices?.[0]?.delta?.content
          if (delta) {
            yield { content: delta, done: false }
          }
        } catch {
          // ignore
        }
      }
    }

    yield { content: '', done: true }
  } catch (err: any) {
    if (err.name === 'AbortError') {
      yield { content: '', done: true, error: '已停止生成' }
    } else {
      yield { content: '', done: true, error: err.message || '网络错误' }
    }
  } finally {
    reader.releaseLock()
  }
}
