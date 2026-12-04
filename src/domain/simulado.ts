import { blocosEmOrdem, type Bloco, type Questao, type Trilha } from './types'

function embaralhar<T>(lista: T[], rng: () => number): T[] {
  const a = [...lista]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function montarSimulado(t: Trilha, rng: () => number = Math.random): Questao[] {
  const questoes = blocosEmOrdem(t).filter((b) => b.tipo !== 'simulado').flatMap((b) => b.quiz ?? [])
  return embaralhar(questoes, rng).map((q) => {
    const ordem = embaralhar(q.alternativas.map((_, i) => i), rng)
    return { ...q, alternativas: ordem.map((i) => q.alternativas[i]), correta: ordem.indexOf(q.correta) }
  })
}

export function questoesDoBloco(b: Bloco, t: Trilha, rng?: () => number): Questao[] {
  if (b.tipo === 'simulado' && !b.quiz?.length) return montarSimulado(t, rng)
  return b.quiz ?? []
}
