import { diffDias } from './datas'
import { blocosEmOrdem, type Bloco, type Dia, type Trilha } from './types'

export type EstadoTrilha = 'sem_prazo' | 'em_andamento' | 'prazo_passou' | 'concluida'
export interface RitmoTrilha {
  feitos: number; total: number; blocosRestantes: number; tempoRestanteMin: number
  diasRestantes: number | null; ritmo: number | null; estado: EstadoTrilha; proximoBloco: Bloco | null
}

export function calcularRitmo(t: Trilha, concluidos: Set<string>, hoje: Dia): RitmoTrilha {
  const blocos = blocosEmOrdem(t)
  const pendentes = blocos.filter((b) => !concluidos.has(b.id))
  const base = {
    feitos: blocos.length - pendentes.length,
    total: blocos.length,
    blocosRestantes: pendentes.length,
    tempoRestanteMin: pendentes.reduce((s, b) => s + b.duracaoMin, 0),
    proximoBloco: pendentes[0] ?? null,
  }
  if (pendentes.length === 0) {
    return { ...base, diasRestantes: t.prazo ? Math.max(0, diffDias(hoje, t.prazo)) : null, ritmo: null, estado: 'concluida' }
  }
  if (!t.prazo) return { ...base, diasRestantes: null, ritmo: null, estado: 'sem_prazo' }
  const dias = diffDias(hoje, t.prazo)
  if (dias < 0) return { ...base, diasRestantes: 0, ritmo: null, estado: 'prazo_passou' }
  const diasRestantes = Math.max(1, dias)
  return { ...base, diasRestantes, ritmo: pendentes.length / diasRestantes, estado: 'em_andamento' }
}

export function formatarRitmo(r: number): string {
  const n = r.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  return `≈ ${n} ${r < 2 ? 'bloco' : 'blocos'}/dia`
}
