const https = require('https');
const readline = require('readline');
const fs = require('fs');
const path = require('path');

// 读取 .env 文件
function loadEnv() {
  const envPath = path.join(__dirname, '.env');
  try {
    const content = fs.readFileSync(envPath, 'utf-8');
    for (const line of content.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim();
      if (!process.env[key]) process.env[key] = val;
    }
  } catch {}
}
loadEnv();

const API_KEY = process.env.DEEPSEEK_API_KEY || '';
const API_URL = 'api.deepseek.com';

if (!API_KEY) {
  console.error('\x1b[31m❌ 请先在 .env 文件中配置 DEEPSEEK_API_KEY\x1b[0m');
  process.exit(1);
}

let messages = [
  { role: 'system', content: '你是 DeepSeek AI 助手，请用中文回复。你擅长代码、写作、分析和各种知识问答。' }
];
let currentModel = 'deepseek-v4-flash';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: '',
  terminal: true
});

function streamChat(model, onChunk, onDone, onError) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      model,
      messages,
      stream: true
    });

    const options = {
      hostname: API_URL,
      path: '/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let buffer = '';

      res.on('data', (chunk) => {
        buffer += chunk.toString();
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith('data: ')) continue;

          const data = trimmed.slice(6);
          if (data === '[DONE]') {
            onDone?.();
            resolve();
            return;
          }

          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              onChunk?.(content);
            }
            if (parsed.choices?.[0]?.finish_reason === 'stop') {
              onDone?.();
              resolve();
            }
          } catch { }
        }
      });

      res.on('end', () => {
        onDone?.();
        resolve();
      });
    });

    req.on('error', (err) => {
      onError?.(err.message);
      reject(err);
    });

    req.write(postData);
    req.end();
  });
}

function printBanner() {
  console.log('\x1b[36m╔══════════════════════════════════════╗\x1b[0m');
  console.log('\x1b[36m║     🤖 DeepSeek AI Chat (CLI)       ║\x1b[0m');
  console.log('\x1b[36m╚══════════════════════════════════════╝\x1b[0m');
  console.log('');
  console.log('\x1b[90m命令: /model 切换模型  /new 新对话  /help 帮助  /exit 退出\x1b[0m');
  console.log(`\x1b[90m当前模型: \x1b[33m${currentModel}\x1b[0m`);
  console.log('');
}

function printHelp() {
  console.log('');
  console.log('\x1b[33m可用命令:\x1b[0m');
  console.log('  \x1b[32m/model flash\x1b[0m    切换为 DeepSeek V4 Flash');
  console.log('  \x1b[32m/model pro\x1b[0m      切换为 DeepSeek V4 Pro');
  console.log('  \x1b[32m/new\x1b[0m             清空对话历史，开始新对话');
  console.log('  \x1b[32m/help\x1b[0m            显示此帮助');
  console.log('  \x1b[32m/exit\x1b[0m            退出');
  console.log('  \x1b[32mCtrl+C\x1b[0m           退出');
  console.log('');
}

function printPrompt() {
  const modelColor = currentModel === 'deepseek-v4-flash' ? '\x1b[33m' : '\x1b[35m';
  process.stdout.write(`\n${modelColor}[${currentModel}]\x1b[0m \x1b[36mYou > \x1b[0m`);
}

function ask() {
  printPrompt();
  rl.once('line', async (input) => {
    const trimmed = input.trim();

    // 处理命令
    if (trimmed.startsWith('/')) {
      const parts = trimmed.split(/\s+/);
      const cmd = parts[0].toLowerCase();

      switch (cmd) {
        case '/exit':
        case '/quit':
          console.log('\x1b[33m再见！\x1b[0m');
          rl.close();
          return;

        case '/new':
          messages = messages.slice(0, 1); // 保留 system prompt
          console.log('\x1b[32m✓ 已开始新对话\x1b[0m');
          ask();
          return;

        case '/model':
          const modelName = parts[1]?.toLowerCase();
          if (modelName === 'flash' || modelName === 'deepseek-v4-flash') {
            currentModel = 'deepseek-v4-flash';
            console.log(`\x1b[32m✓ 已切换为 DeepSeek V4 Flash\x1b[0m`);
          } else if (modelName === 'pro' || modelName === 'deepseek-v4-pro') {
            currentModel = 'deepseek-v4-pro';
            console.log(`\x1b[32m✓ 已切换为 DeepSeek V4 Pro\x1b[0m`);
          } else {
            console.log(`\x1b[33m用法: /model flash 或 /model pro\x1b[0m`);
            console.log(`  当前模型: ${currentModel}`);
          }
          ask();
          return;

        case '/help':
          printHelp();
          ask();
          return;

        default:
          console.log(`\x1b[33m未知命令: ${cmd}  (输入 /help 查看帮助)\x1b[0m`);
          ask();
          return;
      }
    }

    // 空输入
    if (!trimmed) {
      ask();
      return;
    }

    // 添加用户消息
    messages.push({ role: 'user', content: trimmed });

    // 调用 API
    process.stdout.write(`\x1b[32mAI > \x1b[0m`);
    let fullResponse = '';

    try {
      await streamChat(
        currentModel,
        (chunk) => {
          fullResponse += chunk;
          process.stdout.write(chunk);
        },
        () => {
          process.stdout.write('\n');
        },
        (err) => {
          process.stdout.write(`\n\x1b[31m❌ 错误: ${err}\x1b[0m\n`);
        }
      );
    } catch (err) {
      console.log(`\x1b[31m❌ 请求失败: ${err.message}\x1b[0m`);
    }

    // 保存助手回复
    if (fullResponse) {
      messages.push({ role: 'assistant', content: fullResponse });
    }

    ask();
  });
}

// 启动
printBanner();
ask();
