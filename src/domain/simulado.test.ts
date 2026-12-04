import { describe, expect, it } from 'vitest'
import { questaoFake, trilhaFake } from '../test/fabrica'
import { montarSimulado, questoesDoBloco } from './simulado'
import { blocosEmOrdem, type Trilha } from './types'

function comQuizzes(): Trilha {
  const t = trilhaFake({ id: 't', unidades: [[10, 10], [10, 10], [30]] })
  const [u0b0, u0b1, , u1b1, sim] = blocosEmOrdem(t)
  u0b1.tipo = 'quiz'; u0b1.quiz = [1, 2, 3].map(questaoFake)
  u1b1.tipo = 'quiz'; u1b1.quiz = [4, 5].map(questaoFake)
  sim.tipo = 'simulado'; sim.quiz = null
  u0b0.quiz = null
  return t
}
const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646

describe('montarSimulado', () => {
  it('junta todas as questões e preserva a resposta certa ao embaralhar', () => {
    const t = comQuizzes()
    const s = montarSimulado(t, seeded(42))
    expect(s).toHaveLength(5)
    const originais = new Map(blocosEmOrdem(t).flatMap((b) => b.quiz ?? []).map((q) => [q.enunciado, q]))
    for (const q of s) {
      const o = originais.get(q.enunciado)!
      expect(q.alternativas[q.correta]).toBe(o.alternativas[o.correta])
      expect([...q.alternativas].sort()).toEqual([...o.alternativas].sort())
    }
  })
  it('é determinístico com o mesmo rng', () => {
    expect(montarSimulado(comQuizzes(), seeded(7))).toEqual(montarSimulado(comQuizzes(), seeded(7)))
  })
  it('não altera a trilha original', () => {
    const t = comQuizzes()
    const antes = JSON.stringify(t)
    montarSimulado(t, seeded(3))
    expect(JSON.stringify(t)).toBe(antes)
  })
})

describe('questoesDoBloco', () => {
  it('bloco quiz devolve o próprio quiz; simulado sem quiz monta o simulado', () => {
    const t = comQuizzes()
    const b = blocosEmOrdem(t)
    expect(questoesDoBloco(b[1], t).map((q) => q.enunciado)).toEqual(['Q1', 'Q2', 'Q3'])
    expect(questoesDoBloco(b[4], t, seeded(1))).toHaveLength(5)
    expect(questoesDoBloco(b[0], t)).toEqual([])
  })
})
