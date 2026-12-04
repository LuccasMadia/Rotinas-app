import { diaSP, diffDias, somarDias } from './datas'
import { blocosEmOrdem, type Conclusao, type Dia, type Frente, type Trilha } from './types'

export interface InfoSequencia { sequencia: number; estudouHoje: boolean; diasSemEstudar: number | null; precisaRetomada: boolean }

function contagemPorDia(c: Conclusao[]): Map<Dia, number> {
  const m = new Map<Dia, number>()
  for (const x of c) {
    const d = diaSP(x.concluidoEm)
    m.set(d, (m.get(d) ?? 0) + 1)
  }
  return m
}

export function calcularSequencia(c: Conclusao[], hoje: Dia): InfoSequencia {
  const dias = contagemPorDia(c)
  const estudados = [...dias.keys()].filter((d) => d <= hoje).sort()
  const ultimo = estudados.at(-1)
  if (!ultimo) return { sequencia: 0, estudouHoje: false, diasSemEstudar: null, precisaRetomada: false }
  const estudouHoje = ultimo === hoje
  let sequencia = 0
  let dia = estudouHoje ? hoje : somarDias(hoje, -1)
  while (dias.has(dia)) { sequencia++; dia = somarDias(dia, -1) }
  const diasSemEstudar = diffDias(ultimo, hoje)
  return { sequencia, estudouHoje, diasSemEstudar, precisaRetomada: diasSemEstudar >= 2 }
}

export function historicoDias(c: Conclusao[], hoje: Dia, semanas: number): { dia: Dia; blocos: number }[] {
  const dias = contagemPorDia(c)
  const n = semanas * 7
  return Array.from({ length: n }, (_, i) => {
    const dia = somarDias(hoje, i - n + 1)
    return { dia, blocos: dias.get(dia) ?? 0 }
  })
}

/** Segunda-feira da semana do dia. */
function inicioDaSemana(dia: Dia): Dia {
  const dow = new Date(dia + 'T00:00:00Z').getUTCDay() // 0 = domingo
  return somarDias(dia, -((dow + 6) % 7))
}

export function blocosPorSemana(
  c: Conclusao[], trilhas: Trilha[], hoje: Dia, semanas: number,
): { inicioSemana: Dia; porFrente: Record<Frente, number> }[] {
  const frenteDoBloco = new Map<string, Frente>()
  for (const t of trilhas) for (const b of blocosEmOrdem(t)) frenteDoBloco.set(b.id, t.frente)
  const ultima = inicioDaSemana(hoje)
  const res = Array.from({ length: semanas }, (_, i) => ({
    inicioSemana: somarDias(ultima, (i - semanas + 1) * 7),
    porFrente: { faculdade: 0, kiwify: 0, ingles: 0, outro: 0 } as Record<Frente, number>,
  }))
  for (const x of c) {
    const frente = frenteDoBloco.get(x.blocoId)
    if (!frente) continue
    const s = res.find((r) => r.inicioSemana === inicioDaSemana(diaSP(x.concluidoEm)))
    if (s) s.porFrente[frente]++
  }
  return res
}
