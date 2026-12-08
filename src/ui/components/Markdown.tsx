import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

// remark-gfm: tabelas, listas de tarefas e riscado — para o conteúdo ficar fiel ao PDF original
export default function Markdown({ children }: { children: string }) {
  return <div className="md"><ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown></div>
}
