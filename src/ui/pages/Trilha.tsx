import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useAcao, useDados } from '../../data/hooks'
import { hojeSP } from '../../domain/datas'
import { formatarMinutos, NOME_FRENTE, plural } from '../../domain/formatos'
import { calcularRitmo, formatarRitmo } from '../../domain/ritmo'
import AnelProgresso from '../components/AnelProgresso'
import MapaMetro from '../components/MapaMetro'
import { botaoSec, card, sutil, titulo } from '../estilo'

function Info({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-slate-500">{rotulo}</p>
      <p className="font-semibold">{valor}</p>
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

  const [abertos, setAbertos] = useState<Set<string> | null>(null)
  const rolou = useRef(false)
  useEffect(() => {
    if (!trilha || abertos) return
    const alvo = params.get('bloco') ?? proximoId
    setAbertos(new Set(alvo ? [alvo] : []))
  }, [trilha, abertos, params, proximoId])
  useEffect(() => {
    if (!abertos || rolou.current) return
    const alvo = params.get('bloco') ?? proximoId
    if (alvo) document.getElementById(`bloco-${alvo}`)?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
    rolou.current = true
  }, [abertos, params, proximoId])

  if (!trilha || !r) {
    return carregando ? null : (
      <div className={card}>Trilha não encontrada. <Link to="/trilhas" className="text-indigo-600 underline">Voltar</Link></div>
    )
  }

  const alternar = (b: string) =>
    setAbertos((s) => { const n = new Set(s); if (n.has(b)) n.delete(b); else n.add(b); return n })

  const status =
    r.estado === 'concluida' ? 'Trilha concluída! 🎉' :
    r.estado === 'prazo_passou' ? 'O prazo passou. Atualize a data ou arquive a trilha.' :
    r.estado === 'em_andamento' ? `${formatarRitmo(r.ritmo!)} para fechar a tempo` : null

  return (
    <div className="flex flex-col gap-6">
      <header className={`${card} flex flex-col gap-4`}>
        <div className="flex items-start gap-4">
          <AnelProgresso feitos={r.feitos} total={r.total} tamanho={72} cor={trilha.cor} />
          <div className="min-w-0 flex-1">
            <p className={sutil}>{NOME_FRENTE[trilha.frente]}</p>
            <h1 className={titulo}>{trilha.titulo}</h1>
            {status && <p className={`mt-1 font-medium ${r.estado === 'prazo_passou' ? 'text-amber-600' : 'text-indigo-700 dark:text-indigo-300'}`}>{status}</p>}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Info rotulo="Blocos" valor={`${r.feitos}/${r.total}`} />
          <Info rotulo="Até a prova" valor={r.diasRestantes == null ? '—' : plural(r.diasRestantes, 'dia', 'dias')} />
          <Info rotulo="Tempo restante" valor={formatarMinutos(r.tempoRestanteMin)} />
          <label className="flex flex-col">
            <span className="text-xs uppercase tracking-wide text-slate-500">Data da prova</span>
            <input type="date" value={trilha.prazo ?? ''} aria-label="Data da prova"
              onChange={(e) => despachar({ tipo: 'prazo', trilhaId: trilha.id, prazo: e.target.value || null })}
              className="min-h-11 rounded-lg border border-slate-300 bg-transparent px-2 dark:border-slate-700" />
          </label>
        </div>
        <button className={`${botaoSec} self-start text-sm`}
          onClick={() => despachar({ tipo: 'arquivar', trilhaId: trilha.id, arquivada: !trilha.arquivada })}>
          {trilha.arquivada ? 'Desarquivar' : 'Arquivar'}
        </button>
      </header>
      <MapaMetro trilha={trilha} concluidoEm={concluidoEm} abertos={abertos ?? new Set()} proximoId={proximoId} onToggle={alternar} />
    </div>
  )
}
