import { useState } from 'react'
import md from '../../../docs/prompt-gerar-trilha.md?raw'
import { extrairPrompts } from '../../domain/prompts'
import { atraso, botao, botaoSec } from '../estilo'

export const prompts = extrairPrompts(md)

const DICAS = [
  'Cole no chat do Claude, troque os [colchetes] e anexe os PDFs.',
  'Envie na mesma conversa, depois do resumo. Baixe o .json e importe aqui.',
  'Para cursos sem PDF: cole a lista de aulas no lugar indicado.',
]

/** Botões para copiar o prompt padrão de cada etapa antes de enviar o conteúdo ao Claude. */
export default function CopiarPrompts() {
  const [copiado, setCopiado] = useState<number | null>(null)
  async function copiar(i: number) {
    await navigator.clipboard.writeText(prompts[i].texto)
    setCopiado(i)
    setTimeout(() => setCopiado((c) => (c === i ? null : c)), 2000)
  }
  return (
    <ol className="flex flex-col gap-2">
      {prompts.map((p, i) => (
        <li key={p.titulo} style={atraso(i)} className="surgir flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-papel p-3">
          <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-terra-clara font-extrabold text-terra-texto">{i + 1}</span>
          <div className="min-w-0 flex-1">
            <p className="font-bold">{p.titulo.replace(/^\d+\.\s*/, '')}</p>
            {DICAS[i] && <p className="text-sm text-suave">{DICAS[i]}</p>}
          </div>
          <button type="button" className={i < 2 ? botao : botaoSec} aria-label={`Copiar prompt: ${p.titulo}`} onClick={() => copiar(i)}>
            {copiado === i ? <span className="pulo inline-block">Copiado! ✓</span> : 'Copiar prompt'}
          </button>
        </li>
      ))}
    </ol>
  )
}
