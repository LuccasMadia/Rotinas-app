import { useDados } from '../../data/hooks'
import { hojeSP } from '../../domain/datas'
import { formatarDiaCurto, NOME_FRENTE, plural } from '../../domain/formatos'
import { blocosPorSemana, calcularSequencia, historicoDias } from '../../domain/sequencia'
import type { Frente } from '../../domain/types'
import { atraso, card, etiqueta, sutil, titulo } from '../estilo'

const FRENTES: Frente[] = ['faculdade', 'kiwify', 'ingles', 'outro']
const nivel = (n: number) => `var(--heat-${Math.min(n, 3)})`

export default function Progresso() {
  const { trilhas, conclusoes } = useDados()
  const hoje = hojeSP()
  const seq = calcularSequencia(conclusoes, hoje)
  const dias = historicoDias(conclusoes, hoje, 12)
  const semanasHeat = Array.from({ length: 12 }, (_, i) => dias.slice(i * 7, i * 7 + 7))
  const semanas = blocosPorSemana(conclusoes, trilhas, hoje, 8)
  const maxSemana = Math.max(1, ...semanas.map((s) => FRENTES.reduce((a, f) => a + s.porFrente[f], 0)))
  const diasEstudados = dias.filter((d) => d.blocos > 0).length

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className={etiqueta}>Seu caminho</p>
        <h1 className={titulo}>Progresso</h1>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { v: seq.sequencia, r: 'dias seguidos', i: '🔥' },
          { v: diasEstudados, r: 'dias com estudo (12 sem.)', i: '📅' },
          { v: conclusoes.length, r: 'blocos concluídos', i: '✅' },
        ].map((x, k) => (
          <div key={x.r} className={`${card} surgir p-4`} style={atraso(k)}>
            <p className="flex items-center gap-1.5 font-serif text-3xl font-semibold tabular-nums">
              <span aria-hidden className={`text-lg ${k === 0 && x.v > 0 ? 'chama' : ''}`}>{x.i}</span>{x.v}
            </p>
            <p className={sutil}>{x.r}</p>
          </div>
        ))}
      </div>

      <section className={`${card} surgir`} style={atraso(3)}>
        <h2 className="font-serif text-xl font-semibold">Dias estudados</h2>
        <p className={`${sutil} mb-3`}>Últimas 12 semanas</p>
        <div className="flex gap-1 overflow-x-auto">
          {semanasHeat.map((sem, i) => (
            <div key={i} className="flex flex-col gap-1">
              {sem.map((d) => {
                const rotulo = `${formatarDiaCurto(d.dia)}: ${plural(d.blocos, 'bloco', 'blocos')}`
                return (
                  <div key={d.dia} role="img" aria-label={rotulo} title={rotulo}
                    className={`h-4 w-4 rounded-[4px] sm:h-5 sm:w-5 ${d.dia === hoje ? 'ring-2 ring-terra ring-offset-1 ring-offset-cartao' : ''}`}
                    style={{ background: nivel(d.blocos) }} />
                )
              })}
            </div>
          ))}
        </div>
        <div className={`${sutil} mt-3 flex items-center gap-1`}>
          <span>Menos</span>
          {[0, 1, 2, 3].map((n) => <span key={n} className="h-3 w-3 rounded-[3px]" style={{ background: nivel(n) }} />)}
          <span>Mais</span>
        </div>
      </section>

      <section className={`${card} surgir`} style={atraso(4)}>
        <h2 className="font-serif text-xl font-semibold">Blocos por semana</h2>
        <p className={`${sutil} mb-2`}>Últimas 8 semanas, por frente</p>
        <ul className="mb-3 flex flex-wrap gap-3 text-sm">
          {FRENTES.map((f) => (
            <li key={f} className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-sm" style={{ background: `var(--frente-${f})` }} />{NOME_FRENTE[f]}
            </li>
          ))}
        </ul>
        <div className="flex h-40 items-end gap-2 border-b border-borda">
          {semanas.map((s) => {
            const total = FRENTES.reduce((a, f) => a + s.porFrente[f], 0)
            return (
              <div key={s.inicioSemana} className="flex h-full flex-1 flex-col items-center justify-end"
                title={`Semana de ${formatarDiaCurto(s.inicioSemana)}: ${plural(total, 'bloco', 'blocos')}`}>
                {total > 0 && <span className="mb-1 text-xs font-bold tabular-nums text-suave">{total}</span>}
                <div className="flex w-full max-w-10 origin-bottom flex-col-reverse gap-[2px] overflow-hidden rounded-t-[4px] transition-[height] duration-700"
                  style={{ height: `${(total / maxSemana) * 85}%` }}>
                  {FRENTES.filter((f) => s.porFrente[f] > 0).map((f) => (
                    <div key={f} style={{ flexGrow: s.porFrente[f], background: `var(--frente-${f})` }}
                      title={`${NOME_FRENTE[f]}: ${plural(s.porFrente[f], 'bloco', 'blocos')}`} />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
        <div className="mt-1 flex gap-2">
          {semanas.map((s) => <span key={s.inicioSemana} className="flex-1 text-center text-[10px] text-suave">{formatarDiaCurto(s.inicioSemana)}</span>)}
        </div>
        <details className="mt-3 text-sm">
          <summary className="min-h-11 cursor-pointer py-2 font-bold text-suave">Ver tabela</summary>
          <table className="w-full text-left tabular-nums">
            <thead><tr><th className="py-1">Semana</th>{FRENTES.map((f) => <th key={f}>{NOME_FRENTE[f]}</th>)}</tr></thead>
            <tbody>
              {semanas.map((s) => (
                <tr key={s.inicioSemana} className="border-t border-borda">
                  <td className="py-1">{formatarDiaCurto(s.inicioSemana)}</td>
                  {FRENTES.map((f) => <td key={f}>{s.porFrente[f]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </section>
    </div>
  )
}
