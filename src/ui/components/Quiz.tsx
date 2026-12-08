import { useState } from 'react'
import type { Questao } from '../../domain/types'
import { botao, botaoSec, etiqueta } from '../estilo'

export default function Quiz({ questoes, onFinalizar }: {
  questoes: Questao[]; onFinalizar: (acertos: number, total: number) => void
}) {
  const [i, setI] = useState(0)
  const [respostas, setRespostas] = useState<(number | null)[]>(() => questoes.map(() => null))
  const [fim, setFim] = useState(false)

  if (questoes.length === 0) return null
  const acertos = respostas.filter((r, k) => r === questoes[k].correta).length

  if (fim) {
    return (
      <div className="pulo flex flex-col items-start gap-3">
        <p className="flex items-center gap-2 font-serif text-2xl font-semibold">
          <span aria-hidden>{acertos === questoes.length ? '🏆' : acertos >= questoes.length / 2 ? '👏' : '💪'}</span>
          <span>{acertos} de {questoes.length} certas</span>
        </p>
        <button className={botaoSec} onClick={() => { setRespostas(questoes.map(() => null)); setI(0); setFim(false) }}>
          Refazer
        </button>
      </div>
    )
  }

  const q = questoes[i]
  const resp = respostas[i]
  const ultima = i === questoes.length - 1

  function escolher(k: number) {
    if (resp !== null) return
    setRespostas((r) => r.map((x, j) => (j === i ? k : x)))
  }

  function avancar() {
    if (!ultima) return setI(i + 1)
    setFim(true)
    onFinalizar(acertos, questoes.length)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <p className={etiqueta}>Questão {i + 1} de {questoes.length}</p>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-borda" aria-hidden>
          <div className="h-full rounded-full bg-terra transition-all duration-500" style={{ width: `${((i + (resp === null ? 0 : 1)) / questoes.length) * 100}%` }} />
        </div>
      </div>
      <p key={i} className="surgir font-bold leading-snug">{q.enunciado}</p>
      <div className="flex flex-col gap-2">
        {q.alternativas.map((alt, k) => {
          const estado = resp === null ? 'livre' : k === q.correta ? 'certa' : k === resp ? 'errada' : 'neutra'
          const cor = {
            livre: 'border-borda bg-cartao hover:-translate-y-0.5 hover:border-terra',
            certa: 'pulo border-salvia bg-salvia-clara',
            errada: 'border-erro bg-erro-clara',
            neutra: 'border-borda opacity-50',
          }[estado]
          return (
            <button key={k} data-estado={estado} onClick={() => escolher(k)}
              className={`min-h-11 rounded-2xl border-2 px-4 py-2.5 text-left font-semibold transition ${cor}`}>
              {alt}
            </button>
          )
        })}
      </div>
      {resp !== null && (
        <>
          <p className={`surgir rounded-2xl p-4 text-sm ${resp === q.correta ? 'bg-salvia-clara' : 'bg-mel-clara'}`}>
            <strong>{resp === q.correta ? 'Certo! ' : 'Não foi dessa vez. '}</strong>{q.explicacao}
          </p>
          <button className={`${botao} self-end`} onClick={avancar}>{ultima ? 'Ver resultado' : 'Próxima'}</button>
        </>
      )}
    </div>
  )
}
