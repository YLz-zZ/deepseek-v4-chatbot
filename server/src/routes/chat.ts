import { Router, type Request, type Response } from 'express'

const router = Router()

interface ChatRequestBody {
  messages: { role: string; content: string }[]
  model: string
  apiKey?: string
}

router.post('/completions', async (req: Request, res: Response) => {
  const { messages, model, apiKey } = req.body as ChatRequestBody

  // 优先使用请求中的 apiKey，其次使用环境变量
  const effectiveApiKey = apiKey || process.env.DEEPSEEK_API_KEY

  if (!effectiveApiKey) {
    res.status(401).json({ error: 'API Key 未配置。请在界面中设置 API Key，或在 .env 文件中配置 DEEPSEEK_API_KEY' })
    return
  }

  // 设置 SSE 响应头
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.setHeader('X-Accel-Buffering', 'no')

  try {
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${effectiveApiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content: '你是 DeepSeek AI 助手，请用中文回复用户的问题。你擅长代码、写作、分析和各种知识问答。',
          },
          ...messages.map((m) => ({ role: m.role, content: m.content })),
        ],
        stream: true,
      }),
    })

    if (!response.ok) {
      const errorBody = await response.text().catch(() => 'Unknown error')
      let errorMessage = `DeepSeek API 错误 (${response.status})`

      if (response.status === 401) {
        errorMessage = 'API Key 无效，请检查你的 API Key 是否正确'
      } else if (response.status === 429) {
        errorMessage = '请求过于频繁，请稍后再试'
      } else if (response.status === 500) {
        errorMessage = 'DeepSeek 服务端错误，请稍后再试'
      }

      res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: '' }, finish_reason: 'error' }] })}\n\n`)
      res.write(`data: ${JSON.stringify({ error: errorBody ? `${errorMessage}: ${errorBody}` : errorMessage })}\n\n`)
      res.write('data: [DONE]\n\n')
      res.end()
      return
    }

    // 将 DeepSeek 的 SSE 流透传到客户端
    const reader = response.body?.getReader()
    if (!reader) {
      res.write('data: [DONE]\n\n')
      res.end()
      return
    }

    const decoder = new TextDecoder()

    // 监听客户端断开连接
    req.on('close', () => {
      reader.cancel().catch(() => {})
    })

    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) {
          res.write('data: [DONE]\n\n')
          res.end()
          return
        }
        res.write(decoder.decode(value))

        // 确保数据立即发送
        if (typeof (res as any).flush === 'function') {
          ;(res as any).flush()
        }
      }
    } catch (err: any) {
      if (err.name !== 'AbortError' && err.name !== 'TypeError') {
        console.error('SSE 流错误:', err)
      }
      if (!res.writableEnded) {
        res.end()
      }
    }
  } catch (err: any) {
    console.error('API 请求错误:', err)
    if (!res.headersSent) {
      res.status(500).json({ error: `请求失败: ${err.message}` })
    } else if (!res.writableEnded) {
      res.end()
    }
  }
})

export default router
