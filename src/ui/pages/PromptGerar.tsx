import { useState } from 'react'
import { Link } from 'react-router-dom'
import { prompts } from '../components/CopiarPrompts'
import Markdown from '../components/Markdown'
import { botao, card, link, sutil, titulo } from '../estilo'

export default function PromptGerar() {
  const [copiado, setCopiado] = useState<number | null>(null)
  async function copiar(i: number) {
    await navigator.clipboard.writeText(prompts[i].texto)
    setCopiado(i)
    setTimeout(() => setCopiado(null), 2000)
  }
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Link to="/importar" className={`${sutil} font-bold hover:text-tinta`}>← Importar</Link>
        <h1 className={titulo}>Prompts para o Claude</h1>
        <p className={sutil}>
          Faculdade: copie o prompt 1, anexe os PDFs e envie; o Claude identifica a matéria, faz o resumo completo e a trilha em .json. Curso online: deixe a guia do curso aberta e envie o prompt 2 para o Claude no Chrome.
        </p>
      </div>
      {prompts.map((p, i) => (
        <section key={p.titulo} className={card}>
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-semibold">{p.titulo}</h2>
            <button className={botao} onClick={() => copiar(i)}>{copiado === i ? 'Copiado!' : 'Copiar prompt'}</button>
          </div>
          <details>
            <summary className="min-h-11 cursor-pointer py-2 text-sm font-bold text-suave">Ver o prompt</summary>
            <div className="max-h-[60vh] overflow-auto text-sm"><Markdown>{p.texto}</Markdown></div>
          </details>
        </section>
      ))}
    </div>
  )
}
