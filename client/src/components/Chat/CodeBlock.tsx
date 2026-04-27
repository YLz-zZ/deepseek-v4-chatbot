import { useState, type ReactNode } from 'react'
import { Check, Copy } from 'lucide-react'

interface Props {
  children: ReactNode
  className?: string
}

export default function CodeBlock({ children, className }: Props) {
  const [copied, setCopied] = useState(false)
  const language = className?.replace('language-', '') || ''
  const code = extractTextContent(children)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = code
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="relative group my-3 rounded-xl overflow-hidden border border-border/30">
      {/* 顶栏 */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#1a1a1a] border-b border-border/30">
        <span className="text-[11px] text-text-muted uppercase tracking-wider font-mono">
          {language || 'code'}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-[11px] text-text-muted hover:text-text-secondary transition-colors"
        >
          {copied ? (
            <>
              <Check size={13} className="text-green-400" />
              已复制
            </>
          ) : (
            <>
              <Copy size={13} />
              复制
            </>
          )}
        </button>
      </div>

      {/* 代码内容 */}
      <pre className="p-4 overflow-x-auto text-sm leading-relaxed bg-[#0d0d0d]">
        <code className={`${className || ''} font-mono`}>{children}</code>
      </pre>
    </div>
  )
}

function extractTextContent(node: ReactNode): string {
  if (typeof node === 'string') return node
  if (typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(extractTextContent).join('')
  if (node && typeof node === 'object' && 'props' in node) {
    return extractTextContent((node as any).props.children)
  }
  return ''
}
