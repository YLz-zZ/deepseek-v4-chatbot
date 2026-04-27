export type ModelType = 'deepseek-v4-flash' | 'deepseek-v4-pro';

export type MessageRole = 'user' | 'assistant' | 'system';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: number;
  model?: ModelType;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  model: ModelType;
}

export interface ModelInfo {
  id: ModelType;
  name: string;
  description: string;
}

export const MODELS: ModelInfo[] = [
  { id: 'deepseek-v4-flash', name: 'DeepSeek V4 Flash', description: '快速响应，适合日常对话' },
  { id: 'deepseek-v4-pro', name: 'DeepSeek V4 Pro', description: '更强推理能力，适合复杂任务' },
];

export interface StreamChunk {
  content: string;
  done: boolean;
  error?: string;
}
