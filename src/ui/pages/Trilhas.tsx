import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDados } from '../../data/hooks'
import { hojeSP } from '../../domain/datas'
import { formatarDiaCurto, NOME_FRENTE, plural } from '../../domain/formatos'
import { calcularRitmo, formatarRitmo } from '../../domain/ritmo'
import type { Trilha } from '../../domain/types'
import AnelProgresso from '../components/AnelProgresso'
import SeloPrazo from '../components/SeloPrazo'
import { atraso, botao, card, etiqueta, link, sutil, titulo } from '../estilo'

const ICONE_FRENTE: Record<Trilha['frente'], string> = { faculdade: '🎓', kiwify: '💻', ingles: '🗣️', outro: '📌' }

function CardTrilha({ t, concluidos, hoje, i }: { t: Trilha; concluidos: Set<string>; hoje: string; i: number }) {
  const r = calcularRitmo(t, concluidos, hoje)
  const concluida = r.estado === 'concluida'
  const rodape =
    concluida ? 'Trilha concluída' :
    r.estado === 'em_andamento' ? `Prova ${formatarDiaCurto(t.prazo!)} · ${formatarRitmo(r.ritmo!)}` :
    r.estado === 'prazo_passou' ? 'Atualize a data da prova' :
    'Sem data de prova'
  return (
    <Link to={`/trilhas/${t.id}`} style={atraso(i)}
      className={`${card} surgir group relative flex flex-col gap-4 overflow-hidden !p-0 transition hover:-translate-y-1`}>
      {/* faixa com a cor da matéria */}
      <span aria-hidden className="h-1.5 w-full" style={{ background: t.cor }} />

      <div className="flex flex-col gap-4 px-5">
        <div className="flex items-center justify-between gap-2">
          <span className={`${etiqueta} flex items-center gap-1.5`}><span aria-hidden className="text-sm">{ICONE_FRENTE[t.frente]}</span>{NOME_FRENTE[t.frente]}</span>
          {!concluida && <SeloPrazo dias={r.diasRestantes} passou={r.estado === 'prazo_passou'} />}
        </div>

        <h2 className="line-clamp-2 font-serif text-xl font-semibold leading-snug">{t.titulo}</h2>

        <div className="flex items-center gap-4">
          <AnelProgresso feitos={r.feitos} total={r.total} tamanho={68} />
          <div className="min-w-0">
            <p className="font-extrabold">{r.feitos} de {plural(r.total, 'bloco', 'blocos')}</p>
            {concluida
              ? <p className={`${sutil} flex items-center gap-1`}><span className="pulo inline-block" aria-hidden>🎉</span>Tudo feito!</p>
              : r.proximoBloco && (
                <p className={`${sutil} line-clamp-2`}>Próximo: <span className="font-semibold text-tinta">{r.proximoBloco.titulo}</span></p>
              )}
          </div>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-borda px-5 py-3">
        <span className={`text-sm font-semibold ${r.estado === 'prazo_passou' ? 'text-[var(--st-vermelho-texto)]' : 'text-suave'}`}>{rodape}</span>
        <span className="flex items-center gap-1 text-sm font-extrabold text-terra-texto">
          {concluida ? 'Revisar' : 'Continuar'} <span className="seta" aria-hidden>→</span>
        </span>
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
      <div className="grid gap-4 sm:grid-cols-2">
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
