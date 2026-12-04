import { useState } from 'react'
import type { Questao } from '../../domain/types'
import { botao, botaoSec } from '../estilo'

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
      <div className="flex flex-col items-start gap-3">
        <p className="text-lg font-semibold">{acertos} de {questoes.length} certas</p>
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
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Questão {i + 1} de {questoes.length}</p>
      <p className="font-medium">{q.enunciado}</p>
      <div className="flex flex-col gap-2">
        {q.alternativas.map((alt, k) => {
          const estado = resp === null ? 'livre' : k === q.correta ? 'certa' : k === resp ? 'errada' : 'neutra'
          const cor = {
            livre: 'border-slate-300 hover:border-indigo-400 dark:border-slate-700',
            certa: 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950',
            errada: 'border-red-500 bg-red-50 dark:bg-red-950',
            neutra: 'border-slate-200 opacity-60 dark:border-slate-800',
          }[estado]
          return (
            <button key={k} data-estado={estado} onClick={() => escolher(k)}
              className={`min-h-11 rounded-xl border-2 px-3 py-2 text-left ${cor}`}>
              {alt}
            </button>
          )
        })}
      </div>
      {resp !== null && (
        <>
          <p className={`rounded-xl p-3 text-sm ${resp === q.correta ? 'bg-emerald-50 dark:bg-emerald-950' : 'bg-amber-50 dark:bg-amber-950'}`}>
            <strong>{resp === q.correta ? 'Certo! ' : 'Não foi dessa vez. '}</strong>{q.explicacao}
          </p>
          <button className={`${botao} self-end`} onClick={avancar}>{ultima ? 'Ver resultado' : 'Próxima'}</button>
        </>
      )}
    </div>
  )
}
