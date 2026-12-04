import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDados } from '../../data/hooks'
import { hojeSP } from '../../domain/datas'
import { formatarMinutos, plural } from '../../domain/formatos'
import { blocoRetomada, recomendar, type Minutos } from '../../domain/recomendacao'
import { calcularRitmo, formatarRitmo } from '../../domain/ritmo'
import { calcularSequencia } from '../../domain/sequencia'
import type { Bloco, Trilha } from '../../domain/types'
import { botao, card, sutil, titulo } from '../estilo'

const OPCOES: { min: Minutos; rotulo: string }[] = [
  { min: 30, rotulo: '30 min' }, { min: 60, rotulo: '60 min' }, { min: 90, rotulo: '90+ min' },
]
const CHAVE_MIN = 'estudos:minutos'

function lerMinutos(): Minutos {
  const v = Number(localStorage.getItem(CHAVE_MIN))
  return v === 30 || v === 60 || v === 90 ? v : 60
}

function linkBloco(b: Bloco) {
  return `/trilhas/${b.trilhaId}?bloco=${b.id}`
}

function nomeUnidade(t: Trilha | undefined, b: Bloco) {
  return t?.unidades.find((u) => u.id === b.unidadeId)?.titulo ?? ''
}

export default function Inicio() {
  const { trilhas, conclusoes, carregando } = useDados()
  const [minutos, setMinutos] = useState<Minutos>(lerMinutos)
  const hoje = hojeSP()

  if (carregando) return null
  if (trilhas.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className={titulo}>Estudar agora</h1>
        <div className={`${card} text-center`}>
          <p className="text-lg font-semibold">Importe sua primeira matéria</p>
          <p className={`${sutil} mt-1`}>Gere a trilha no chat do Claude e traga o JSON para cá.</p>
          <Link to="/importar" className={`${botao} mt-4`}>Importar matéria</Link>
        </div>
      </div>
    )
  }

  const concluidos = new Set(conclusoes.map((c) => c.blocoId))
  const seq = calcularSequencia(conclusoes, hoje)
  const rec = recomendar(trilhas, conclusoes, hoje, minutos)
  const porId = new Map(trilhas.map((t) => [t.id, t]))
  const retomada = seq.precisaRetomada && rec.ranking[0] ? blocoRetomada(rec.ranking[0], concluidos) : null
  const prazos = trilhas
    .filter((t) => !t.arquivada && t.prazo)
    .map((t) => ({ t, r: calcularRitmo(t, concluidos, hoje) }))
    .filter((x) => x.r.estado === 'em_andamento')
    .sort((a, b) => (a.t.prazo! < b.t.prazo! ? -1 : 1))
    .slice(0, 3)
  const idsSugeridos = new Set(rec.sugestao.map((b) => b.trilhaId))
  const outras = rec.ranking
    .filter((t) => !idsSugeridos.has(t.id))
    .slice(0, 2)
    .map((t) => ({ t, b: calcularRitmo(t, concluidos, hoje).proximoBloco }))
    .filter((x): x is { t: Trilha; b: Bloco } => !!x.b)

  function escolher(m: Minutos) {
    setMinutos(m)
    localStorage.setItem(CHAVE_MIN, String(m))
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className={titulo}>Estudar agora</h1>
        <p className="font-medium">{seq.sequencia > 0 ? `🔥 Sequência: ${plural(seq.sequencia, 'dia', 'dias')}` : 'Comece sua sequência hoje'}</p>
      </div>

      {retomada && (
        <div className={`${card} border-amber-300 bg-amber-50 dark:border-amber-800 dark:bg-amber-950`}>
          <p className="font-semibold">Faz {seq.diasSemEstudar} dias — que tal um bloco curto pra voltar?</p>
          <Link to={linkBloco(retomada)} className="mt-2 inline-flex min-h-11 items-center gap-2 font-medium text-amber-900 underline dark:text-amber-200">
            {retomada.titulo} · {formatarMinutos(retomada.duracaoMin)} →
          </Link>
        </div>
      )}

      {prazos.length > 0 && (
        <div className={card}>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Prazos</p>
          <ul className="flex flex-col gap-1">
            {prazos.map(({ t, r }) => (
              <li key={t.id}>
                <Link to={`/trilhas/${t.id}`} className="hover:underline">
                  {t.titulo} · {plural(r.diasRestantes!, 'dia', 'dias')} · {formatarRitmo(r.ritmo!)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className={card}>
        <p className="mb-2 text-sm font-medium">Quanto tempo você tem?</p>
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Tempo disponível">
          {OPCOES.map((o) => (
            <button key={o.min} onClick={() => escolher(o.min)} aria-pressed={minutos === o.min}
              className={`min-h-11 rounded-xl border-2 font-medium ${minutos === o.min
                ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300 dark:border-slate-700'}`}>
              {o.rotulo}
            </button>
          ))}
        </div>

        {rec.sugestao.length === 0 ? (
          <p className="mt-4 text-center font-medium">Tudo em dia! Nenhum bloco pendente.</p>
        ) : (
          <ol className="mt-4 flex flex-col gap-2">
            {rec.sugestao.map((b, i) => {
              const t = porId.get(b.trilhaId)
              return (
                <li key={b.id} data-testid="sugestao"
                  className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                  <span className="h-10 w-1.5 shrink-0 rounded-full" style={{ background: t?.cor }} aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className={sutil}>{t?.titulo} · {nomeUnidade(t, b)}</p>
                    <p className="font-semibold">{b.titulo}</p>
                    <p className={sutil}>{formatarMinutos(b.duracaoMin)}</p>
                  </div>
                  <Link to={linkBloco(b)} className={i === 0 ? botao : 'min-h-11 px-3 py-2 font-medium text-indigo-600'}>Abrir</Link>
                </li>
              )
            })}
          </ol>
        )}
      </div>

      {outras.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Outras opções</p>
          <div className="flex flex-col gap-2">
            {outras.map(({ t, b }) => (
              <Link key={t.id} to={linkBloco(b)} className={`${card} flex min-h-11 items-center justify-between gap-2 py-3`}>
                <span className="min-w-0 truncate"><span className="font-medium">{t.titulo}</span> · {b.titulo}</span>
                <span className={sutil}>{formatarMinutos(b.duracaoMin)}</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
