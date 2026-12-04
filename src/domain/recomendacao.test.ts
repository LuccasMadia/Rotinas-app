import { describe, expect, it } from 'vitest'
import { trilhaFake } from '../test/fabrica'
import { blocoRetomada, recomendar } from './recomendacao'
import type { Conclusao } from './types'

const em = (blocoId: string, dia: string): Conclusao => ({ blocoId, concluidoEm: `${dia}T15:00:00Z` })
const HOJE = '2027-02-03'

describe('recomendar', () => {
  it('modo apertado: faculdade com ritmo alto vem antes da Kiwify parada', () => {
    const fac = trilhaFake({ id: 'fac', prazo: '2027-02-15', unidades: [Array(18).fill(40)] }) // 1.5/dia
    const kiw = trilhaFake({ id: 'kiw', frente: 'kiwify', unidades: [[30, 30]] })
    const r = recomendar([kiw, fac], [em('kiw-u0-b0', '2027-01-24')], HOJE, 60)
    expect(r.modo).toBe('apertado')
    expect(r.ranking.map((t) => t.id)).toEqual(['fac', 'kiw'])
  })
  it('modo folgado: a mais parada vem primeiro', () => {
    const fac = trilhaFake({ id: 'fac', prazo: '2027-02-13', unidades: [[40, 40, 40, 40]] }) // 3 pendentes/10 dias = 0.3
    const kiw = trilhaFake({ id: 'kiw', frente: 'kiwify', unidades: [[30, 30]] })
    const r = recomendar([fac, kiw], [em('fac-u0-b0', '2027-02-02'), em('kiw-u0-b0', '2027-01-24')], HOJE, 60)
    expect(r.modo).toBe('folgado')
    expect(r.ranking[0].id).toBe('kiw')
  })
  it('modo folgado: empate no tempo parado favorece trilha com prazo', () => {
    const fac = trilhaFake({ id: 'fac', prazo: '2027-06-01', unidades: [[40]] })
    const kiw = trilhaFake({ id: 'kiw', frente: 'kiwify', unidades: [[30]] })
    expect(recomendar([kiw, fac], [], HOJE, 60).ranking[0].id).toBe('fac')
  })
  it('duas com prazo: maior ritmo primeiro', () => {
    const a = trilhaFake({ id: 'a', prazo: '2027-02-13', unidades: [Array(10).fill(40)] }) // 1.0
    const b = trilhaFake({ id: 'b', prazo: '2027-02-13', unidades: [Array(20).fill(40)] }) // 2.0
    expect(recomendar([a, b], [], HOJE, 30).ranking.map((t) => t.id)).toEqual(['b', 'a'])
  })
  it('90 min: blocos consecutivos da trilha do topo', () => {
    const t = trilhaFake({ id: 't', unidades: [[40, 40, 40]] })
    const r = recomendar([t], [], HOJE, 90)
    expect(r.sugestao.map((b) => b.id)).toEqual(['t-u0-b0', 't-u0-b1'])
  })
  it('30 min: sugere 1 bloco mesmo maior que o tempo', () => {
    const t = trilhaFake({ id: 't', unidades: [[45, 20]] })
    expect(recomendar([t], [], HOJE, 30).sugestao.map((b) => b.id)).toEqual(['t-u0-b0'])
  })
  it('se a trilha do topo acaba, continua na próxima', () => {
    const a = trilhaFake({ id: 'a', prazo: '2027-02-04', unidades: [[30, 30]] })
    const b = trilhaFake({ id: 'b', frente: 'kiwify', unidades: [[30, 30]] })
    const r = recomendar([a, b], [em('a-u0-b0', '2027-02-02')], HOJE, 60)
    expect(r.sugestao.map((x) => x.id)).toEqual(['a-u0-b1', 'b-u0-b0'])
  })
  it('vazio: sem trilhas, arquivadas ou concluídas', () => {
    const vazio = { modo: 'folgado', ranking: [], sugestao: [] }
    expect(recomendar([], [], HOJE, 60)).toEqual(vazio)
    expect(recomendar([trilhaFake({ arquivada: true })], [], HOJE, 60)).toEqual(vazio)
    const t = trilhaFake({ id: 'c', unidades: [[30]] })
    expect(recomendar([t], [em('c-u0-b0', '2027-02-01')], HOJE, 60)).toEqual(vazio)
  })
  it('trilha com prazo passado é tratada como sem prazo', () => {
    const velha = trilhaFake({ id: 'v', prazo: '2027-01-01', unidades: [Array(30).fill(40)] })
    const kiw = trilhaFake({ id: 'k', frente: 'kiwify', unidades: [[30]] })
    const r = recomendar([velha, kiw], [em('v-u0-b0', '2027-02-02')], HOJE, 30)
    expect(r.modo).toBe('folgado')
    expect(r.ranking[0].id).toBe('k')
  })
})

describe('blocoRetomada', () => {
  it('pendente mais curto, o primeiro em caso de empate', () => {
    const t = trilhaFake({ id: 't', unidades: [[40, 15, 15]] })
    expect(blocoRetomada(t, new Set())?.id).toBe('t-u0-b1')
  })
  it('null se não há pendentes', () => {
    const t = trilhaFake({ id: 't', unidades: [[40]] })
    expect(blocoRetomada(t, new Set(['t-u0-b0']))).toBeNull()
  })
})
