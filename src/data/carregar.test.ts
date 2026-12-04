import { describe, expect, it } from 'vitest'
import { trilhaFake } from '../test/fabrica'
import { carregarComPendentes } from './pendentes'
import type { Acao } from './filaOffline'

const anterior = { trilhas: [trilhaFake({ id: 't', unidades: [[30]] })], conclusoes: [] }
const concluir: Acao = { tipo: 'concluir', blocoId: 't-u0-b0', concluidoEm: '2026-12-04T10:00:00Z' }

describe('carregarComPendentes', () => {
  it('online: aplica pendências sobre os dados do servidor', async () => {
    const r = await carregarComPendentes(async () => anterior, async () => [concluir], undefined)
    expect(r.conclusoes).toHaveLength(1)
  })
  it('offline: usa os dados anteriores (cache) com as pendências da fila', async () => {
    const r = await carregarComPendentes(async () => { throw new Error('Failed to fetch') }, async () => [concluir], anterior)
    expect(r.conclusoes).toEqual([{ blocoId: 't-u0-b0', concluidoEm: '2026-12-04T10:00:00Z' }])
  })
  it('offline sem cache: propaga o erro', async () => {
    await expect(carregarComPendentes(async () => { throw new Error('x') }, async () => [], undefined)).rejects.toThrow('x')
  })
})
