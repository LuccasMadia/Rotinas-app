import { useState } from 'react'
import { Link } from 'react-router-dom'
import md from '../../../docs/prompt-gerar-trilha.md?raw'
import { extrairPrompts } from '../../domain/prompts'
import Markdown from '../components/Markdown'
import { botao, card, sutil, titulo } from '../estilo'

const prompts = extrairPrompts(md)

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
        <Link to="/importar" className="text-sm text-indigo-600">← Importar</Link>
        <h1 className={titulo}>Como gerar o JSON</h1>
        <p className={sutil}>
          Copie o prompt, troque o que está entre colchetes, anexe os PDFs no chat do Claude e importe o arquivo .json que ele entregar.
        </p>
      </div>
      {prompts.map((p, i) => (
        <section key={p.titulo} className={card}>
          <div className="mb-2 flex items-center justify-between gap-2">
            <h2 className="font-semibold">{p.titulo}</h2>
            <button className={botao} onClick={() => copiar(i)}>{copiado === i ? 'Copiado!' : 'Copiar prompt'}</button>
          </div>
          <details>
            <summary className="min-h-11 cursor-pointer py-2 text-sm text-slate-500">Ver o prompt</summary>
            <div className="max-h-[60vh] overflow-auto text-sm"><Markdown>{p.texto}</Markdown></div>
          </details>
        </section>
      ))}
    </div>
  )
}
