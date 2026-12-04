import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDados } from '../../data/hooks'
import { hojeSP } from '../../domain/datas'
import { formatarDiaCurto, NOME_FRENTE } from '../../domain/formatos'
import { calcularRitmo, formatarRitmo } from '../../domain/ritmo'
import type { Trilha } from '../../domain/types'
import AnelProgresso from '../components/AnelProgresso'
import { botao, card, sutil, titulo } from '../estilo'

function CardTrilha({ t, concluidos, hoje }: { t: Trilha; concluidos: Set<string>; hoje: string }) {
  const r = calcularRitmo(t, concluidos, hoje)
  const status =
    r.estado === 'concluida' ? 'Concluída' :
    r.estado === 'prazo_passou' ? 'Prazo passou' :
    r.estado === 'em_andamento' ? `Prova ${formatarDiaCurto(t.prazo!)} · ${formatarRitmo(r.ritmo!)}` :
    'Sem prazo'
  return (
    <Link to={`/trilhas/${t.id}`} className={`${card} flex items-center gap-4 hover:border-indigo-300`}>
      <AnelProgresso feitos={r.feitos} total={r.total} cor={t.cor} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{t.titulo}</p>
        <p className={sutil}>{NOME_FRENTE[t.frente]} · {r.feitos}/{r.total} blocos</p>
        <p className={`text-sm ${r.estado === 'prazo_passou' ? 'text-amber-600' : ''}`}>{status}</p>
      </div>
    </Link>
  )
}

export default function Trilhas() {
  const { trilhas, conclusoes, carregando } = useDados()
  const [verArquivadas, setVerArquivadas] = useState(false)
  const hoje = hojeSP()
  const concluidos = new Set(conclusoes.map((c) => c.blocoId))
  const ativas = trilhas.filter((t) => !t.arquivada)
  const arquivadas = trilhas.filter((t) => t.arquivada)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className={titulo}>Trilhas</h1>
        <Link to="/importar" className={botao}>Importar matéria</Link>
      </div>
      {!carregando && trilhas.length === 0 && (
        <div className={`${card} text-center`}>
          <p>Nenhuma matéria ainda. <Link to="/importar" className="text-indigo-600 underline">Importe a primeira.</Link></p>
        </div>
      )}
      <div className="grid gap-3 lg:grid-cols-2">
        {ativas.map((t) => <CardTrilha key={t.id} t={t} concluidos={concluidos} hoje={hoje} />)}
      </div>
      {arquivadas.length > 0 && (
        <section>
          <button className="min-h-11 text-sm text-slate-500" onClick={() => setVerArquivadas((v) => !v)}>
            {verArquivadas ? '▾' : '▸'} Arquivadas ({arquivadas.length})
          </button>
          {verArquivadas && (
            <div className="mt-2 grid gap-3 opacity-70 lg:grid-cols-2">
              {arquivadas.map((t) => <CardTrilha key={t.id} t={t} concluidos={concluidos} hoje={hoje} />)}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
