import { diaSP, diffDias } from './datas'
import { calcularRitmo, type RitmoTrilha } from './ritmo'
import { blocosEmOrdem, type Bloco, type Conclusao, type Dia, type Trilha } from './types'

export type Minutos = 30 | 60 | 90
export interface Recomendacao { modo: 'apertado' | 'folgado'; ranking: Trilha[]; sugestao: Bloco[] }

const LIMITE_APERTADO = 0.5

interface Candidata { t: Trilha; r: RitmoTrilha; parado: number; comPrazo: boolean }

export function recomendar(trilhas: Trilha[], c: Conclusao[], hoje: Dia, minutos: Minutos): Recomendacao {
  const concluidos = new Set(c.map((x) => x.blocoId))
  const ultimaPorBloco = new Map(c.map((x) => [x.blocoId, diaSP(x.concluidoEm)]))

  const candidatas: Candidata[] = trilhas
    .filter((t) => !t.arquivada)
    .map((t) => {
      const r = calcularRitmo(t, concluidos, hoje)
      const ultimos = blocosEmOrdem(t).map((b) => ultimaPorBloco.get(b.id)).filter((d): d is Dia => !!d).sort()
      const ultimo = ultimos.at(-1)
      return { t, r, parado: ultimo ? diffDias(ultimo, hoje) : Infinity, comPrazo: r.estado === 'em_andamento' }
    })
    .filter((x) => x.r.estado !== 'concluida')

  if (candidatas.length === 0) return { modo: 'folgado', ranking: [], sugestao: [] }

  const porParado = (a: Candidata, b: Candidata) => b.parado - a.parado || Number(b.comPrazo) - Number(a.comPrazo)
  const apertado = candidatas.some((x) => x.comPrazo && (x.r.ritmo ?? 0) > LIMITE_APERTADO)

  let ordem: Candidata[]
  if (apertado) {
    const comPrazo = candidatas
      .filter((x) => x.comPrazo)
      .sort((a, b) => b.r.ritmo! - a.r.ritmo! || (a.t.prazo! < b.t.prazo! ? -1 : a.t.prazo! > b.t.prazo! ? 1 : 0))
    ordem = [...comPrazo, ...candidatas.filter((x) => !x.comPrazo).sort(porParado)]
  } else {
    ordem = [...candidatas].sort(porParado)
  }

  const sugestao: Bloco[] = []
  let soma = 0
  fora: for (const { t } of ordem) {
    for (const b of blocosEmOrdem(t).filter((b) => !concluidos.has(b.id))) {
      if (sugestao.length > 0 && soma + b.duracaoMin > minutos) break fora
      sugestao.push(b)
      soma += b.duracaoMin
    }
  }

  return { modo: apertado ? 'apertado' : 'folgado', ranking: ordem.map((x) => x.t), sugestao }
}

/** Bloco pendente mais curto (o primeiro na ordem em caso de empate). */
export function blocoRetomada(t: Trilha, concluidos: Set<string>): Bloco | null {
  let melhor: Bloco | null = null
  for (const b of blocosEmOrdem(t)) {
    if (concluidos.has(b.id)) continue
    if (!melhor || b.duracaoMin < melhor.duracaoMin) melhor = b
  }
  return melhor
}
