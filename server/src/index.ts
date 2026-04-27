import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import path from 'path'
import fs from 'fs'
import chatRouter from './routes/chat'

// 尝试加载 .env 文件（本地开发用），没有也没关系
const envPath = path.resolve(__dirname, '../../.env')
if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath })
}

const app = express()
const PORT = process.env.PORT || 3001

// 中间件
app.use(cors())
app.use(express.json({ limit: '1mb' }))

// API 路由
app.use('/api/chat', chatRouter)

// 可用模型列表
app.get('/api/models', (_req, res) => {
  res.json({
    models: [
      { id: 'deepseek-v4-flash', name: 'DeepSeek V4 Flash', description: '快速响应，适合日常对话' },
      { id: 'deepseek-v4-pro', name: 'DeepSeek V4 Pro', description: '更强推理能力，适合复杂任务' },
    ],
  })
})

// 健康检查
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() })
})

// 静态文件服务（生产构建后）
const clientDist = path.resolve(__dirname, '../../client/dist')
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist))
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'))
  })
}

// 启动服务器
app.listen(PORT, () => {
  console.log(`✅ 服务器运行在 http://localhost:${PORT}`)
  console.log(`📝 API 代理: http://localhost:${PORT}/api/chat/completions`)
  console.log(`🔑 API Key: ${process.env.DEEPSEEK_API_KEY ? '已配置' : '未配置（可在界面中设置）'}`)
})
