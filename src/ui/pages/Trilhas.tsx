import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDados } from '../../data/hooks'
import { hojeSP } from '../../domain/datas'
import { formatarDiaCurto, NOME_FRENTE } from '../../domain/formatos'
import { calcularRitmo, formatarRitmo } from '../../domain/ritmo'
import type { Trilha } from '../../domain/types'
import AnelProgresso from '../components/AnelProgresso'
import { atraso, botao, card, chip, link, sutil, titulo } from '../estilo'

function CardTrilha({ t, concluidos, hoje, i }: { t: Trilha; concluidos: Set<string>; hoje: string; i: number }) {
  const r = calcularRitmo(t, concluidos, hoje)
  const status =
    r.estado === 'concluida' ? 'Concluída' :
    r.estado === 'prazo_passou' ? 'Prazo passou' :
    r.estado === 'em_andamento' ? `Prova ${formatarDiaCurto(t.prazo!)} · ${formatarRitmo(r.ritmo!)}` :
    'Sem prazo'
  return (
    <Link to={`/trilhas/${t.id}`} style={atraso(i)} className={`${card} surgir group flex items-center gap-4 transition hover:-translate-y-1`}>
      <AnelProgresso feitos={r.feitos} total={r.total} tamanho={64} cor={t.cor} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-serif text-lg font-semibold">{t.titulo}</p>
        <p className={sutil}>{NOME_FRENTE[t.frente]} · {r.feitos}/{r.total} blocos</p>
        <p className={`${chip} mt-1.5 ${r.estado === 'prazo_passou' ? 'bg-mel-clara text-mel' : r.estado === 'concluida' ? 'bg-salvia-clara text-salvia' : 'bg-terra-clara text-terra-texto'}`}>{status}</p>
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
        <Link to="/importar" className={botao}>+ Importar</Link>
      </div>
      {!carregando && trilhas.length === 0 && (
        <div className={`${card} text-center`}>
          <p>Nenhuma matéria ainda. <Link to="/importar" className={link}>Importe a primeira.</Link></p>
        </div>
      )}
      <div className="grid gap-3 lg:grid-cols-2">
        {ativas.map((t, i) => <CardTrilha key={t.id} t={t} concluidos={concluidos} hoje={hoje} i={i} />)}
      </div>
      {arquivadas.length > 0 && (
        <section>
          <button className="min-h-11 text-sm font-bold text-suave" onClick={() => setVerArquivadas((v) => !v)}>
            {verArquivadas ? '▾' : '▸'} Arquivadas ({arquivadas.length})
          </button>
          {verArquivadas && (
            <div className="mt-2 grid gap-3 opacity-70 lg:grid-cols-2">
              {arquivadas.map((t, i) => <CardTrilha key={t.id} t={t} concluidos={concluidos} hoje={hoje} i={i} />)}
            </div>
          )}
        </section>
      )}
    </div>
  )
}
