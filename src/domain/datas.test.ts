import { describe, expect, it } from 'vitest'
import { diaSP, diffDias, hojeSP, somarDias } from './datas'
import { blocosEmOrdem } from './types'
import type { Bloco, Trilha } from './types'

const bloco = (id: string, ordem: number): Bloco => ({
  id, trilhaId: 't', unidadeId: 'u', ordem, titulo: id, tipo: 'conteudo', tags: [],
  saber: '', atividade: '', avisos: null, exercicios: null, quiz: null,
})

describe('datas', () => {
  it('diaSP usa o fuso de São Paulo (23:30 SP ainda é o mesmo dia)', () => {
    expect(diaSP('2026-12-05T02:30:00Z')).toBe('2026-12-04')
    expect(diaSP('2026-12-05T03:00:00Z')).toBe('2026-12-05')
    expect(diaSP(new Date('2026-12-05T02:30:00Z'))).toBe('2026-12-04')
  })
  it('hojeSP aplica o fuso ao instante dado', () => {
    expect(hojeSP(new Date('2027-01-01T02:00:00Z'))).toBe('2026-12-31')
  })
  it('diffDias conta dias inteiros entre dias de calendário', () => {
    expect(diffDias('2027-02-03', '2027-02-15')).toBe(12)
    expect(diffDias('2026-12-31', '2027-01-01')).toBe(1)
    expect(diffDias('2027-02-15', '2027-02-03')).toBe(-12)
  })
  it('somarDias atravessa mês', () => {
    expect(somarDias('2027-02-28', 1)).toBe('2027-03-01')
    expect(somarDias('2027-01-01', -1)).toBe('2026-12-31')
  })
  it('blocosEmOrdem ordena por unidade e depois por bloco', () => {
    const t: Trilha = {
      id: 't', titulo: 'T', frente: 'outro', prazo: null, cor: '#000', arquivada: false, criadaEm: '',
      unidades: [
        { id: 'u2', trilhaId: 't', ordem: 1, titulo: 'U2', resumo: null, blocos: [bloco('c', 1), bloco('b', 0)] },
        { id: 'u1', trilhaId: 't', ordem: 0, titulo: 'U1', resumo: null, blocos: [bloco('a', 0)] },
      ],
    }
    expect(blocosEmOrdem(t).map((b) => b.id)).toEqual(['a', 'b', 'c'])
  })
})
