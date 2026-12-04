import { describe, expect, it } from 'vitest'
import { trilhaFake } from '../test/fabrica'
import { aplicarPendentes } from './pendentes'

const dados = () => ({
  trilhas: [trilhaFake({ id: 't', prazo: '2027-02-15', unidades: [[30, 30]] })],
  conclusoes: [{ blocoId: 't-u0-b0', concluidoEm: '2026-12-01T10:00:00Z' }],
})

describe('aplicarPendentes', () => {
  it('concluir adiciona e desfazer remove', () => {
    const r = aplicarPendentes(dados(), [
      { tipo: 'concluir', blocoId: 't-u0-b1', concluidoEm: '2026-12-04T10:00:00Z' },
      { tipo: 'desfazer', blocoId: 't-u0-b0' },
    ])
    expect(r.conclusoes).toEqual([{ blocoId: 't-u0-b1', concluidoEm: '2026-12-04T10:00:00Z' }])
  })
  it('concluir um bloco já concluído não duplica', () => {
    const r = aplicarPendentes(dados(), [{ tipo: 'concluir', blocoId: 't-u0-b0', concluidoEm: '2026-12-04T10:00:00Z' }])
    expect(r.conclusoes).toHaveLength(1)
  })
  it('prazo e arquivar alteram a trilha sem mutar o original', () => {
    const d = dados()
    const r = aplicarPendentes(d, [
      { tipo: 'prazo', trilhaId: 't', prazo: null },
      { tipo: 'arquivar', trilhaId: 't', arquivada: true },
    ])
    expect(r.trilhas[0]).toMatchObject({ prazo: null, arquivada: true })
    expect(d.trilhas[0].prazo).toBe('2027-02-15')
  })
})
