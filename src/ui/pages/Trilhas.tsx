import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDados } from '../../data/hooks'
import { hojeSP } from '../../domain/datas'
import { formatarDiaCurto, NOME_FRENTE } from '../../domain/formatos'
import { calcularRitmo, formatarRitmo } from '../../domain/ritmo'
import type { Trilha } from '../../domain/types'
import AnelProgresso from '../components/AnelProgresso'
import SeloPrazo from '../components/SeloPrazo'
import { atraso, botao, card, chip, link, sutil, titulo } from '../estilo'

function CardTrilha({ t, concluidos, hoje, i }: { t: Trilha; concluidos: Set<string>; hoje: string; i: number }) {
  const r = calcularRitmo(t, concluidos, hoje)
  const status =
    r.estado === 'concluida' ? 'Concluída' :
    r.estado === 'prazo_passou' ? null :
    r.estado === 'em_andamento' ? `Prova ${formatarDiaCurto(t.prazo!)} · ${formatarRitmo(r.ritmo!)}` :
    'Sem prazo'
  return (
    <Link to={`/trilhas/${t.id}`} style={atraso(i)} className={`${card} surgir group flex items-center gap-4 transition hover:-translate-y-1`}>
      <AnelProgresso feitos={r.feitos} total={r.total} tamanho={64} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-serif text-lg font-semibold">{t.titulo}</p>
        <p className={sutil}>{NOME_FRENTE[t.frente]} · {r.feitos}/{r.total} blocos</p>
        <p className="mt-1.5 flex flex-wrap items-center gap-1.5">
          {r.estado !== 'concluida' && <SeloPrazo dias={r.diasRestantes} passou={r.estado === 'prazo_passou'} />}
          {status && <span className={`${chip} ${r.estado === 'concluida' ? 'bg-salvia-clara text-salvia' : 'border border-borda text-suave'}`}>{status}</span>}
        </p>
      </div>
    </Link>
  )
}

const Cor = ({ s }: { s: string }) => (
  <span aria-hidden className="inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: `var(--st-${s})` }} />
)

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
      {trilhas.length > 0 && (
        <details className={`${sutil} -mt-2`}>
          <summary className="min-h-9 cursor-pointer font-bold">O que as cores significam</summary>
          <ul className="mt-1 flex flex-col gap-1">
            <li><strong>Anel (quanto da matéria já foi feito):</strong> <Cor s="verde" /> 75% ou mais · <Cor s="amarelo" /> de 50% a 74% · <Cor s="laranja" /> menos de 50%</li>
            <li><strong>Prazo (dias até a prova):</strong> <Cor s="verde" /> 15 dias ou mais · <Cor s="amarelo" /> de 7 a 14 · <Cor s="vermelho" /> menos de 7</li>
          </ul>
        </details>
      )}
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
