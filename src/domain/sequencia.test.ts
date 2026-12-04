import { describe, expect, it } from 'vitest'
import { trilhaFake } from '../test/fabrica'
import { blocosPorSemana, calcularSequencia, historicoDias } from './sequencia'
import type { Conclusao } from './types'

// meio-dia em SP = 15:00Z
const em = (dia: string, id = dia): Conclusao => ({ blocoId: id, concluidoEm: `${dia}T15:00:00Z` })
const tresDias = [em('2026-12-02'), em('2026-12-03'), em('2026-12-04')]

describe('calcularSequencia', () => {
  it('conta dias seguidos até hoje', () => {
    expect(calcularSequencia(tresDias, '2026-12-04')).toMatchObject({ sequencia: 3, estudouHoje: true, diasSemEstudar: 0 })
  })
  it('mantém a sequência até ontem se hoje ainda não estudou', () => {
    expect(calcularSequencia(tresDias, '2026-12-05')).toEqual({
      sequencia: 3, estudouHoje: false, diasSemEstudar: 1, precisaRetomada: false,
    })
  })
  it('pede retomada depois de 2+ dias', () => {
    expect(calcularSequencia(tresDias, '2026-12-07')).toEqual({
      sequencia: 0, estudouHoje: false, diasSemEstudar: 3, precisaRetomada: true,
    })
  })
  it('23:30 em SP conta para o dia de SP', () => {
    const c = [{ blocoId: 'x', concluidoEm: '2026-12-05T02:30:00Z' }]
    expect(calcularSequencia(c, '2026-12-04').estudouHoje).toBe(true)
  })
  it('sem conclusões', () => {
    expect(calcularSequencia([], '2026-12-04')).toEqual({
      sequencia: 0, estudouHoje: false, diasSemEstudar: null, precisaRetomada: false,
    })
  })
})

describe('historicoDias', () => {
  it('devolve semanas*7 dias terminando hoje, com contagem', () => {
    const h = historicoDias([em('2026-12-04', 'a'), em('2026-12-04', 'b'), em('2026-11-30', 'c')], '2026-12-04', 2)
    expect(h).toHaveLength(14)
    expect(h.at(-1)).toEqual({ dia: '2026-12-04', blocos: 2 })
    expect(h[0].dia).toBe('2026-11-21')
    expect(h.find((d) => d.dia === '2026-11-30')?.blocos).toBe(1)
  })
})

describe('blocosPorSemana', () => {
  it('agrupa de segunda a domingo e por frente', () => {
    const t = trilhaFake({ id: 'ing', frente: 'ingles', unidades: [[30, 30, 30]] })
    // 2026-11-30 é segunda; 2026-12-06 é domingo
    const c = [em('2026-11-30', 'ing-u0-b0'), em('2026-12-06', 'ing-u0-b1'), em('2026-12-07', 'ing-u0-b2')]
    const s = blocosPorSemana(c, [t], '2026-12-07', 2)
    expect(s).toHaveLength(2)
    expect(s[0]).toEqual({ inicioSemana: '2026-11-30', porFrente: { faculdade: 0, kiwify: 0, ingles: 2, outro: 0 } })
    expect(s[1].inicioSemana).toBe('2026-12-07')
    expect(s[1].porFrente.ingles).toBe(1)
  })
})
