import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import CodeBlock from './CodeBlock'
import type { Components } from 'react-markdown'

interface Props {
  content: string
}

const components: Components = {
  code({ className, children, ...props }) {
    const match = /language-(\w+)/.exec(className || '')
    const isInline = !match && !className
    const codeStr = String(children)

    if (isInline) {
      return (
        <code
          className="px-1.5 py-0.5 rounded-md bg-[#1a1a1a] text-accent text-sm font-mono"
          {...props}
        >
          {children}
        </code>
      )
    }

    return (
      <CodeBlock className={className} {...props}>
        {codeStr.replace(/\n$/, '')}
      </CodeBlock>
    )
  },
  pre({ children }) {
    return <>{children}</>
  },
  a({ href, children }) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-accent hover:text-accent-hover underline decoration-accent/30 hover:decoration-accent/60 transition-colors"
      >
        {children}
      </a>
    )
  },
  table({ children }) {
    return (
      <div className="overflow-x-auto my-3">
        <table className="min-w-full border-collapse border border-border/30 text-sm">
          {children}
        </table>
      </div>
    )
  },
  th({ children }) {
    return (
      <th className="border border-border/30 px-3 py-2 bg-[#1a1a1a] text-text-secondary font-medium text-left">
        {children}
      </th>
    )
  },
  td({ children }) {
    return (
      <td className="border border-border/30 px-3 py-2 text-text-primary">
        {children}
      </td>
    )
  },
  blockquote({ children }) {
    return (
      <blockquote className="border-l-[3px] border-accent/50 pl-4 my-3 text-text-secondary italic">
        {children}
      </blockquote>
    )
  },
  ul({ children }) {
    return <ul className="list-disc pl-5 my-2 space-y-1">{children}</ul>
  },
  ol({ children }) {
    return <ol className="list-decimal pl-5 my-2 space-y-1">{children}</ol>
  },
  p({ children }) {
    return <p className="my-2 leading-relaxed">{children}</p>
  },
  h1({ children }) {
    return <h1 className="text-lg font-bold my-4 text-text-primary">{children}</h1>
  },
  h2({ children }) {
    return <h2 className="text-base font-bold my-3 text-text-primary">{children}</h2>
  },
  h3({ children }) {
    return <h3 className="text-sm font-bold my-2 text-text-primary">{children}</h3>
  },
  hr() {
    return <hr className="my-4 border-border/30" />
  },
}

export default function MarkdownRenderer({ content }: Props) {
  return (
    <div className="prose prose-invert max-w-none prose-sm">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
