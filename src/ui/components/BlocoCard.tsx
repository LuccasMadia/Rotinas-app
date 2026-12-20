import { useMemo, type ReactNode } from 'react'
import { useAcao } from '../../data/hooks'
import { diaSP } from '../../domain/datas'
import { formatarDiaCurto } from '../../domain/formatos'
import { questoesDoBloco } from '../../domain/simulado'
import type { Bloco, Trilha } from '../../domain/types'
import { botao, botaoSec, chip, etiqueta } from '../estilo'
import Comemoracao from './Comemoracao'
import Markdown from './Markdown'
import Quiz from './Quiz'
import Recolher from './Recolher'

const ROTULO_TIPO: Record<Bloco['tipo'], string | null> = {
  conteudo: null, quiz: 'Quiz', revisao: 'Revisão', simulado: 'Simulado', vespera: 'Véspera', portal: null,
}
const ICONE_TAG: Record<string, string> = { Ler: '📖', iPad: '✏️', Praticar: '🎯' }

function Secao({ titulo, icone, children, alerta }: { titulo: string; icone: string; children: ReactNode; alerta?: boolean }) {
  return (
    <section className={alerta ? 'rounded-2xl border-2 border-dashed border-mel-borda bg-mel-clara p-4 text-mel' : 'rounded-2xl bg-papel p-4'}>
      <h3 className={`${etiqueta} flex items-center gap-1.5 ${alerta ? '!text-mel' : ''}`}><span aria-hidden>{icone}</span>{titulo}</h3>
      {children}
    </section>
  )
}

export default function BlocoCard({ bloco, trilha, concluidoEm, aberto, onToggle, comemorando, onConcluir, onDesfazer }: {
  bloco: Bloco; trilha: Trilha; concluidoEm: string | null; aberto: boolean; onToggle: () => void
  comemorando?: boolean; onConcluir?: () => void; onDesfazer?: () => void
}) {
  const despachar = useAcao()
  const questoes = useMemo(() => questoesDoBloco(bloco, trilha), [bloco, trilha])
  const tipo = ROTULO_TIPO[bloco.tipo]
  const portal = bloco.tipo === 'portal'

  return (
    <div>
      <button onClick={onToggle} aria-expanded={aberto} className="flex min-h-11 w-full items-start gap-2 text-left">
        <div className="flex-1">
          <p className={`font-bold leading-snug ${concluidoEm ? 'text-suave line-through decoration-2' : ''}`}>{bloco.titulo}</p>
          <p className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {portal && <span className={`${chip} bg-mel-clara text-mel`}><span aria-hidden>🏫</span>Portal da faculdade</span>}
            {tipo && <span className={`${chip} bg-terra-clara text-terra-texto`}>{tipo}</span>}
            {bloco.tags.map((t) => (
              <span key={t} className={`${chip} border border-borda text-suave`}><span aria-hidden>{ICONE_TAG[t]}</span>{t}</span>
            ))}
          </p>
        </div>
        <span aria-hidden className={`mt-1 text-suave transition-transform duration-300 ${aberto ? 'rotate-90' : ''}`}>▸</span>
      </button>

      <Recolher aberto={aberto}>
        <div className="mt-4 flex flex-col gap-3">
          {bloco.avisos && <Secao titulo="Avisos" icone="⚠️" alerta><Markdown>{bloco.avisos}</Markdown></Secao>}
          {bloco.saber.trim() && (
            <Secao titulo={portal ? 'Por que importa' : 'O que você precisa saber'} icone={portal ? '🏫' : '📖'}><Markdown>{bloco.saber}</Markdown></Secao>
          )}
          {bloco.atividade.trim() && (
            <Secao titulo={portal ? 'O que fazer no portal' : 'Sugestão para o iPad'} icone={portal ? '📋' : '✏️'}><Markdown>{bloco.atividade}</Markdown></Secao>
          )}
          {bloco.exercicios && <Secao titulo="Exercícios" icone="🧮"><Markdown>{bloco.exercicios}</Markdown></Secao>}
          {questoes.length > 0 && (
            <Secao titulo={bloco.tipo === 'simulado' ? 'Simulado' : 'Quiz'} icone="🎯">
              <div className="mt-3">
                <Quiz questoes={questoes} onFinalizar={(acertos, total) =>
                  despachar({ tipo: 'tentativa', blocoId: bloco.id, acertos, total, feitoEm: new Date().toISOString() })} />
              </div>
            </Secao>
          )}
          {comemorando && <Comemoracao texto="Bloco concluído!" />}
          {concluidoEm ? (
            <div className="flex flex-wrap items-center gap-3">
              <p className="flex items-center gap-2 font-bold text-salvia">
                <span className="pulo grid h-7 w-7 place-items-center rounded-full bg-salvia-clara" aria-hidden>✓</span>
                <span>Concluído em {formatarDiaCurto(diaSP(concluidoEm))}</span>
              </p>
              <button className={botaoSec} onClick={() => { despachar({ tipo: 'desfazer', blocoId: bloco.id }); onDesfazer?.() }}>Desfazer</button>
            </div>
          ) : (
            <button className={`${botao} self-start`}
              onClick={() => { despachar({ tipo: 'concluir', blocoId: bloco.id, concluidoEm: new Date().toISOString() }); onConcluir?.() }}>
              {portal ? 'Feito no portal' : 'Marcar como concluído'}
            </button>
          )}
        </div>
      </Recolher>
    </div>
  )
}
