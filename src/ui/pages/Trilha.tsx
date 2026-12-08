import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useAcao, useDados } from '../../data/hooks'
import { hojeSP } from '../../domain/datas'
import { NOME_FRENTE, plural } from '../../domain/formatos'
import { calcularRitmo, formatarRitmo } from '../../domain/ritmo'
import AnelProgresso from '../components/AnelProgresso'
import MapaMetro from '../components/MapaMetro'
import SeloPrazo from '../components/SeloPrazo'
import { botaoSec, card, etiqueta, link, sutil, titulo } from '../estilo'

function Info({ rotulo, valor }: { rotulo: string; valor: ReactNode }) {
  return (
    <div className="rounded-2xl bg-papel px-3 py-2">
      <p className={etiqueta}>{rotulo}</p>
      <p className="font-serif text-lg font-semibold">{valor}</p>
    </div>
  )
}

export default function Trilha() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { trilhas, conclusoes, carregando } = useDados()
  const despachar = useAcao()
  const trilha = trilhas.find((t) => t.id === id)
  const concluidoEm = new Map(conclusoes.map((c) => [c.blocoId, c.concluidoEm]))
  const r = trilha ? calcularRitmo(trilha, new Set(concluidoEm.keys()), hojeSP()) : null
  const proximoId = r?.proximoBloco?.id ?? null

  // só uma parte da trilha aberta por vez (bloco ou resumo de unidade); undefined = ainda não decidido
  const [aberto, setAberto] = useState<string | null | undefined>(undefined)
  const rolou = useRef(false)
  useEffect(() => {
    if (!trilha || aberto !== undefined) return
    setAberto(params.get('bloco') ?? proximoId)
  }, [trilha, aberto, params, proximoId])
  useEffect(() => {
    if (aberto === undefined || rolou.current) return
    const alvo = params.get('bloco') ?? proximoId
    if (alvo) document.getElementById(`bloco-${alvo}`)?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
    rolou.current = true
  }, [aberto, params, proximoId])

  if (!trilha || !r) {
    return carregando ? null : (
      <div className={card}>Trilha não encontrada. <Link to="/trilhas" className={link}>Voltar</Link></div>
    )
  }

  const alternar = (chave: string) => {
    const abrindo = aberto !== chave
    setAberto(abrindo ? chave : null)
    // ao fechar a parte de cima a página encolhe: traz a parte aberta para a tela
    if (abrindo) {
      requestAnimationFrame(() => document.getElementById(chave.startsWith('resumo:') ? chave : `bloco-${chave}`)
        ?.scrollIntoView?.({ behavior: 'smooth', block: 'start' }))
    }
  }

  const status =
    r.estado === 'concluida' ? 'Trilha concluída! 🎉' :
    r.estado === 'prazo_passou' ? 'O prazo passou. Atualize a data ou arquive a trilha.' :
    r.estado === 'em_andamento' ? `${formatarRitmo(r.ritmo!)} para fechar a tempo` : null

  return (
    <div className="flex flex-col gap-6">
      <Link to="/trilhas" className={`${sutil} -mb-3 font-bold hover:text-tinta`}>← Trilhas</Link>
      <header className={`${card} flex flex-col gap-4`}>
        <div className="flex items-start gap-4">
          <AnelProgresso feitos={r.feitos} total={r.total} tamanho={84} />
          <div className="min-w-0 flex-1">
            <p className={sutil}>{NOME_FRENTE[trilha.frente]}</p>
            <h1 className={titulo}>{trilha.titulo}</h1>
            {status && <p className={`mt-1 font-bold ${r.estado === 'prazo_passou' ? 'text-mel' : r.estado === 'concluida' ? 'text-salvia' : 'text-terra-texto'}`}>{status}</p>}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Info rotulo="Blocos" valor={`${r.feitos}/${r.total}`} />
          <Info rotulo="Até a prova" valor={r.diasRestantes == null ? '—'
            : <span className="mt-0.5 inline-block"><SeloPrazo dias={r.diasRestantes} passou={r.estado === 'prazo_passou'} grande /></span>} />
          <label className="col-span-2 flex flex-col rounded-2xl bg-papel px-3 py-2 sm:col-span-1">
            <span className={etiqueta}>Data da prova</span>
            <input type="date" value={trilha.prazo ?? ''} aria-label="Data da prova"
              onChange={(e) => despachar({ tipo: 'prazo', trilhaId: trilha.id, prazo: e.target.value || null })}
              className="min-h-10 rounded-xl border border-borda bg-cartao px-2 font-semibold" />
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to={`/trilhas/${trilha.id}/pdf`} className={`${botaoSec} text-sm`}><span aria-hidden>📄 </span>Baixar PDF para estudar</Link>
          <button className={`${botaoSec} text-sm`}
            onClick={() => despachar({ tipo: 'arquivar', trilhaId: trilha.id, arquivada: !trilha.arquivada })}>
            {trilha.arquivada ? 'Desarquivar' : 'Arquivar'}
          </button>
        </div>
      </header>
      <MapaMetro trilha={trilha} concluidoEm={concluidoEm} aberto={aberto ?? null} proximoId={proximoId} onToggle={alternar} />
    </div>
  )
}
