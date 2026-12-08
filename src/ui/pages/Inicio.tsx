import { Link } from 'react-router-dom'
import { useDados } from '../../data/hooks'
import { hojeSP } from '../../domain/datas'
import { formatarDiaCurto, horaSP, plural, saudacao } from '../../domain/formatos'
import { statusPrazo } from '../../domain/status'
import { blocoRetomada, recomendar } from '../../domain/recomendacao'
import { calcularRitmo, formatarRitmo } from '../../domain/ritmo'
import { calcularSequencia } from '../../domain/sequencia'
import type { Bloco, Trilha } from '../../domain/types'
import AnelProgresso from '../components/AnelProgresso'
import SeloPrazo from '../components/SeloPrazo'
import { ICONE_FRENTE } from '../frentes'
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

  const proximo = rec.sugestao[0]
  const aSeguir = rec.sugestao.slice(1)
  const tProx = proximo ? porId.get(proximo.trilhaId) : undefined

  return (
    <div className="flex flex-col gap-6">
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
        <div className={`${card} surgir flex items-center gap-4 border-2 border-dashed !border-mel-borda !bg-mel-clara text-mel`} style={atraso(1)}>
          <span className="text-3xl" aria-hidden>☕</span>
          <div className="min-w-0 flex-1">
            <p className="font-bold">Faz {seq.diasSemEstudar} dias sem estudar — retome a trilha daqui:</p>
            <Link to={linkBloco(retomada)} className="group mt-1 inline-flex min-h-11 items-center gap-2 font-extrabold underline underline-offset-4">
              {retomada.titulo} <span className="seta" aria-hidden>→</span>
            </Link>
          </div>
        </div>
      )}

      {/* trilha da vez: mesmo desenho dos cartões da tela Trilhas */}
      <section className={`${card} surgir relative flex flex-col overflow-hidden !p-0`} style={atraso(2)}>
        <span aria-hidden className="h-1.5 w-full" style={{ background: topo?.cor ?? 'var(--borda)' }} />
        <div className="flex flex-col gap-4 p-5">
          <div className="flex items-center justify-between gap-2">
            <span className={`${etiqueta} flex items-center gap-1.5`}>
              {topo && <span aria-hidden className="text-sm">{ICONE_FRENTE[topo.frente]}</span>}Siga a trilha
            </span>
            {rTopo && rTopo.estado !== 'concluida' && <SeloPrazo dias={rTopo.diasRestantes} passou={rTopo.estado === 'prazo_passou'} />}
          </div>

          <div className="flex items-center gap-4">
            {topo && rTopo && <AnelProgresso feitos={rTopo.feitos} total={rTopo.total} tamanho={68} />}
            <div className="min-w-0">
              <h2 className="line-clamp-2 font-serif text-xl font-semibold leading-snug">{topo ? topo.titulo : 'Sua trilha'}</h2>
              {rTopo && <p className={sutil}>{rTopo.feitos} de {plural(rTopo.total, 'bloco', 'blocos')}</p>}
            </div>
          </div>

          {!proximo ? (
            <p className="rounded-2xl bg-salvia-clara p-4 text-center font-bold text-salvia">
              <span className="pulo mr-1 inline-block" aria-hidden>🎉</span><span>Tudo em dia! Nenhum bloco pendente.</span>
            </p>
          ) : (
            <ol className="flex flex-col gap-2">
              <li data-testid="sugestao" className="surgir" style={atraso(3)}>
                <Link to={linkBloco(proximo)} className="group flex flex-col gap-3 rounded-2xl bg-terra-clara p-4 transition hover:brightness-105">
                  <div className="flex items-start gap-3">
                    <span aria-hidden className="brilho grid h-8 w-8 shrink-0 place-items-center rounded-full bg-terra text-sm font-extrabold text-sobre-terra">1</span>
                    <div className="min-w-0">
                      <p className={`${etiqueta} !text-terra-texto`}>Próximo bloco</p>
                      <p className="font-serif text-lg font-semibold leading-snug">{proximo.titulo}</p>
                      <p className={`${sutil} truncate`}>{nomeUnidade(tProx, proximo)}</p>
                    </div>
                  </div>
                  <span className={`${botao} pointer-events-none w-full sm:w-auto sm:self-end`}>Começar bloco <span className="seta" aria-hidden>→</span></span>
                </Link>
              </li>
              {aSeguir.length > 0 && <li aria-hidden className={`${etiqueta} mt-2 px-1`}>A seguir</li>}
              {aSeguir.map((b, i) => (
                <li key={b.id} data-testid="sugestao" className="surgir" style={atraso(4 + i)}>
                  <Link to={linkBloco(b)} className="group flex min-h-12 items-center gap-3 rounded-2xl px-2 py-2 transition hover:bg-papel">
                    <span aria-hidden className="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-borda text-xs font-extrabold text-suave">{i + 2}</span>
                    <span className="min-w-0 flex-1 truncate font-semibold">{b.titulo}</span>
                    <span className="seta shrink-0 text-suave" aria-hidden>→</span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </div>
        {topo && (
          <Link to={`/trilhas/${topo.id}`} className="group flex items-center justify-between gap-2 border-t border-borda px-5 py-3 text-sm font-extrabold text-terra-texto">
            Ver trilha completa <span className="seta" aria-hidden>→</span>
          </Link>
        )}
      </section>

      {prazos.length > 0 && (
        <section className="surgir" style={atraso(6)}>
          <p className={`${etiqueta} mb-2`}>Prazos</p>
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-3">
            {prazos.map(({ t, r }) => {
              const st = statusPrazo(r.diasRestantes)
              return (
                <li key={t.id}>
                  <Link to={`/trilhas/${t.id}`} aria-label={`${t.titulo}: prova em ${plural(r.diasRestantes!, 'dia', 'dias')}`}
                    className={`${card} flex h-full flex-col gap-2 !p-4 transition hover:-translate-y-0.5`}>
                    <span data-status={st} className="flex items-baseline gap-1.5 rounded-2xl px-3 py-2"
                      style={{ background: `var(--st-${st}-clara)`, color: `var(--st-${st}-texto)` }}>
                      <span className="font-serif text-3xl font-semibold leading-none">{r.diasRestantes}</span>
                      <span className="text-sm font-bold">{r.diasRestantes === 1 ? 'dia' : 'dias'}</span>
                    </span>
                    <span className="line-clamp-2 font-bold leading-snug">{t.titulo}</span>
                    <span className={`${sutil} mt-auto`}>Prova {formatarDiaCurto(t.prazo!)} · {formatarRitmo(r.ritmo!)}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {outras.length > 0 && (
        <section className="surgir" style={atraso(7)}>
          <p className={`${etiqueta} mb-2`}>Outras trilhas</p>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-3">
            {outras.map(({ t, b }) => {
              const r = calcularRitmo(t, concluidos, hoje)
              return (
                <Link key={t.id} to={linkBloco(b)} className={`${card} group relative flex items-center gap-3 overflow-hidden !p-4 !pl-5 transition hover:-translate-y-0.5`}>
                  <span aria-hidden className="absolute inset-y-0 left-0 w-1.5" style={{ background: t.cor }} />
                  <AnelProgresso feitos={r.feitos} total={r.total} tamanho={48} />
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-1 font-bold">{t.titulo}</span>
                    <span className={`${sutil} line-clamp-1`}>Próximo: {b.titulo}</span>
                  </span>
                  <span className="seta text-suave" aria-hidden>→</span>
                </Link>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
