import { Link } from 'react-router-dom'
import { useDados } from '../../data/hooks'
import { hojeSP } from '../../domain/datas'
import { horaSP, plural, saudacao } from '../../domain/formatos'
import { statusPrazo } from '../../domain/status'
import { blocoRetomada, recomendar } from '../../domain/recomendacao'
import { calcularRitmo, formatarRitmo } from '../../domain/ritmo'
import { calcularSequencia } from '../../domain/sequencia'
import type { Bloco, Trilha } from '../../domain/types'
import AnelProgresso from '../components/AnelProgresso'
import { atraso, botao, card, chip, etiqueta, sutil, titulo } from '../estilo'

function linkBloco(b: Bloco) {
  return `/trilhas/${b.trilhaId}?bloco=${b.id}`
}

function nomeUnidade(t: Trilha | undefined, b: Bloco) {
  return t?.unidades.find((u) => u.id === b.unidadeId)?.titulo ?? ''
}

export default function Inicio() {
  const { trilhas, conclusoes, carregando } = useDados()
  const hoje = hojeSP()
  const ola = saudacao(horaSP())

  if (carregando) return null
  if (trilhas.length === 0) {
    return (
      <div className="flex flex-col gap-5">
        <h1 className={titulo}>{ola}!</h1>
        <div className={`${card} surgir flex flex-col items-center gap-2 py-10 text-center`}>
          <span className="text-5xl" aria-hidden>📚</span>
          <p className="font-serif text-xl font-semibold">Importe sua primeira matéria</p>
          <p className={sutil}>Gere a trilha no chat do Claude e traga o JSON para cá.</p>
          <Link to="/importar" className={`${botao} mt-3`}>Importar matéria</Link>
        </div>
      </div>
    )
  }

  const concluidos = new Set(conclusoes.map((c) => c.blocoId))
  const seq = calcularSequencia(conclusoes, hoje)
  const rec = recomendar(trilhas, conclusoes, hoje)
  const porId = new Map(trilhas.map((t) => [t.id, t]))
  const topo = rec.ranking[0]
  const rTopo = topo ? calcularRitmo(topo, concluidos, hoje) : null
  const retomada = seq.precisaRetomada && topo ? blocoRetomada(topo, concluidos) : null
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

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className={etiqueta}>Estudar agora</p>
          <h1 className={titulo}>{ola}!</h1>
        </div>
        <p className={`${chip} bg-terra-clara px-3.5 py-1.5 text-sm text-terra-texto`}>
          {seq.sequencia > 0
            ? <><span className="chama" aria-hidden>🔥</span> {plural(seq.sequencia, 'dia seguido', 'dias seguidos')}</>
            : <><span aria-hidden>✨</span> Comece sua sequência hoje</>}
        </p>
      </header>

      {retomada && (
        <div className="surgir rounded-3xl border-2 border-dashed border-mel-borda bg-mel-clara p-5 text-mel" style={atraso(1)}>
          <p className="font-bold">Faz {seq.diasSemEstudar} dias sem estudar — retome a trilha daqui:</p>
          <Link to={linkBloco(retomada)} className="group mt-2 inline-flex min-h-11 items-center gap-2 font-extrabold underline underline-offset-4">
            {retomada.titulo} <span className="seta" aria-hidden>→</span>
          </Link>
        </div>
      )}

      <section className={`${card} surgir`} style={atraso(2)}>
        <div className="flex items-center gap-4">
          {topo && rTopo && <AnelProgresso feitos={rTopo.feitos} total={rTopo.total} tamanho={64} />}
          <div className="min-w-0">
            <p className={etiqueta}>Siga a trilha</p>
            <p className="font-serif text-xl font-semibold leading-snug">{topo ? topo.titulo : 'Sua trilha'}</p>
          </div>
        </div>

        {rec.sugestao.length === 0 ? (
          <p className="mt-4 text-center font-bold">
            <span className="pulo mr-1 inline-block" aria-hidden>🎉</span><span>Tudo em dia! Nenhum bloco pendente.</span>
          </p>
        ) : (
          <ol className="relative mt-5 flex flex-col gap-1">
            {rec.sugestao.map((b, i) => {
              const t = porId.get(b.trilhaId)
              const primeiro = i === 0
              return (
                <li key={b.id} data-testid="sugestao" className="surgir relative flex items-center gap-3" style={atraso(3 + i)}>
                  {i < rec.sugestao.length - 1 && (
                    <span aria-hidden className="absolute left-[13px] top-9 h-[calc(100%-1.25rem)] w-0.5 rounded bg-borda" />
                  )}
                  <span aria-hidden className={`relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full border-[3px] text-xs font-extrabold ${
                    primeiro ? 'brilho border-terra bg-terra text-sobre-terra' : 'border-borda bg-cartao text-suave'}`}>
                    {i + 1}
                  </span>
                  <Link to={linkBloco(b)} className={`group flex min-h-14 min-w-0 flex-1 items-center gap-3 rounded-2xl px-3 py-2 transition ${
                    primeiro ? 'bg-terra-clara' : 'hover:bg-papel'}`}>
                    <div className="min-w-0 flex-1">
                      <p className={`${sutil} truncate`}>{nomeUnidade(t, b)}</p>
                      <p className="font-bold leading-snug">{b.titulo}</p>
                    </div>
                    {primeiro
                      ? <span className={`${botao} pointer-events-none shrink-0`}>Abrir <span className="seta" aria-hidden>→</span></span>
                      : <span className="seta shrink-0 text-suave" aria-hidden>→</span>}
                  </Link>
                </li>
              )
            })}
          </ol>
        )}
      </section>

      {prazos.length > 0 && (
        <section className="surgir" style={atraso(6)}>
          <p className={`${etiqueta} mb-2`}>Prazos</p>
          <ul className="flex flex-col gap-2">
            {prazos.map(({ t, r }) => (
              <li key={t.id}>
                <Link to={`/trilhas/${t.id}`} className={`${card} flex items-center gap-3 py-3 transition hover:-translate-y-0.5`}>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border-[3px] font-serif text-lg font-semibold"
                    data-status={statusPrazo(r.diasRestantes)} aria-hidden
                    style={{ borderColor: `var(--st-${statusPrazo(r.diasRestantes)})`, background: `var(--st-${statusPrazo(r.diasRestantes)}-clara)`, color: `var(--st-${statusPrazo(r.diasRestantes)}-texto)` }}>
                    {r.diasRestantes}
                  </span>
                  <span className="min-w-0">{t.titulo} · {plural(r.diasRestantes!, 'dia', 'dias')} · {formatarRitmo(r.ritmo!)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {outras.length > 0 && (
        <section className="surgir" style={atraso(7)}>
          <p className={`${etiqueta} mb-2`}>Outras trilhas</p>
          <div className="flex flex-col gap-2">
            {outras.map(({ t, b }) => (
              <Link key={t.id} to={linkBloco(b)} className={`${card} group flex min-h-11 items-center gap-3 py-3 transition hover:-translate-y-0.5`}>
                <span className="h-8 w-1.5 shrink-0 rounded-full" style={{ background: t.cor }} aria-hidden />
                <span className="min-w-0 flex-1 truncate"><span className="font-bold">{t.titulo}</span> · {b.titulo}</span>
                <span className="seta text-suave" aria-hidden>→</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
