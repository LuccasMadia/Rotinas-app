import { useMemo, type ReactNode } from 'react'
import { useAcao } from '../../data/hooks'
import { diaSP } from '../../domain/datas'
import { formatarDiaCurto, formatarMinutos } from '../../domain/formatos'
import { questoesDoBloco } from '../../domain/simulado'
import type { Bloco, Trilha } from '../../domain/types'
import { botao, botaoSec } from '../estilo'
import Markdown from './Markdown'
import Quiz from './Quiz'

const ROTULO_TIPO: Record<Bloco['tipo'], string | null> = {
  conteudo: null, quiz: 'Quiz', revisao: 'Revisão', simulado: 'Simulado', vespera: 'Véspera',
}

function Secao({ titulo, children, alerta }: { titulo: string; children: ReactNode; alerta?: boolean }) {
  return (
    <section className={alerta ? 'rounded-xl border border-amber-300 bg-amber-50 p-3 dark:border-amber-800 dark:bg-amber-950' : ''}>
      <h3 className={`text-sm font-semibold uppercase tracking-wide ${alerta ? 'text-amber-800 dark:text-amber-300' : 'text-slate-500'}`}>{titulo}</h3>
      {children}
    </section>
  )
}

export default function BlocoCard({ bloco, trilha, concluidoEm, aberto, onToggle }: {
  bloco: Bloco; trilha: Trilha; concluidoEm: string | null; aberto: boolean; onToggle: () => void
}) {
  const despachar = useAcao()
  const questoes = useMemo(() => questoesDoBloco(bloco, trilha), [bloco, trilha])
  const tipo = ROTULO_TIPO[bloco.tipo]

  return (
    <div>
      <button onClick={onToggle} aria-expanded={aberto} className="flex min-h-11 w-full items-start gap-2 text-left">
        <div className="flex-1">
          <p className={`font-semibold ${concluidoEm ? 'text-slate-500 line-through decoration-slate-400' : ''}`}>{bloco.titulo}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
            <span>{formatarMinutos(bloco.duracaoMin)}</span>
            {tipo && <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">{tipo}</span>}
            {bloco.tags.map((t) => <span key={t} className="rounded-full bg-slate-100 px-2 py-0.5 dark:bg-slate-800">{t}</span>)}
          </p>
        </div>
        <span aria-hidden className="text-slate-400">{aberto ? '▾' : '▸'}</span>
      </button>

      {aberto && (
        <div className="mt-3 flex flex-col gap-4">
          {bloco.avisos && <Secao titulo="Avisos" alerta><Markdown>{bloco.avisos}</Markdown></Secao>}
          {bloco.saber.trim() && <Secao titulo="O que você precisa saber"><Markdown>{bloco.saber}</Markdown></Secao>}
          {bloco.atividade.trim() && <Secao titulo="Atividade no iPad"><Markdown>{bloco.atividade}</Markdown></Secao>}
          {bloco.exercicios && <Secao titulo="Exercícios"><Markdown>{bloco.exercicios}</Markdown></Secao>}
          {questoes.length > 0 && (
            <Secao titulo={bloco.tipo === 'simulado' ? 'Simulado' : 'Quiz'}>
              <div className="mt-2">
                <Quiz questoes={questoes} onFinalizar={(acertos, total) =>
                  despachar({ tipo: 'tentativa', blocoId: bloco.id, acertos, total, feitoEm: new Date().toISOString() })} />
              </div>
            </Secao>
          )}
          {concluidoEm ? (
            <div className="flex items-center gap-3">
              <p className="font-medium text-emerald-700 dark:text-emerald-400">Concluído em {formatarDiaCurto(diaSP(concluidoEm))}</p>
              <button className={botaoSec} onClick={() => despachar({ tipo: 'desfazer', blocoId: bloco.id })}>Desfazer</button>
            </div>
          ) : (
            <button className={botao}
              onClick={() => despachar({ tipo: 'concluir', blocoId: bloco.id, concluidoEm: new Date().toISOString() })}>
              Marcar como concluído
            </button>
          )}
        </div>
      )}
    </div>
  )
}
