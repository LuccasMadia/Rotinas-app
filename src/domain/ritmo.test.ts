import { describe, expect, it } from 'vitest'
import { trilhaFake } from '../test/fabrica'
import { calcularRitmo, formatarRitmo } from './ritmo'

const dezoito = () => trilhaFake({ id: 't', prazo: '2027-02-15', unidades: [Array(18).fill(40)] })

describe('calcularRitmo', () => {
  it('calcula dias restantes e ritmo', () => {
    const r = calcularRitmo(dezoito(), new Set(), '2027-02-03')
    expect(r.diasRestantes).toBe(12)
    expect(r.ritmo).toBe(1.5)
    expect(r.estado).toBe('em_andamento')
    expect(r.total).toBe(18)
    expect(formatarRitmo(r.ritmo!)).toBe('≈ 1,5 bloco/dia')
  })
  it('no dia da prova conta 1 dia restante', () => {
    const t = trilhaFake({ id: 't', prazo: '2027-02-15', unidades: [[30, 30, 30]] })
    const r = calcularRitmo(t, new Set(), '2027-02-15')
    expect(r.diasRestantes).toBe(1)
    expect(r.ritmo).toBe(3)
    expect(formatarRitmo(3)).toBe('≈ 3,0 blocos/dia')
  })
  it('depois do prazo vira prazo_passou sem ritmo', () => {
    const r = calcularRitmo(dezoito(), new Set(), '2027-02-16')
    expect(r.estado).toBe('prazo_passou')
    expect(r.ritmo).toBeNull()
    expect(r.diasRestantes).toBe(0)
  })
  it('tudo concluído vence prazo passado', () => {
    const t = trilhaFake({ id: 't', prazo: '2027-02-15', unidades: [[30, 30]] })
    const r = calcularRitmo(t, new Set(['t-u0-b0', 't-u0-b1']), '2027-03-01')
    expect(r.estado).toBe('concluida')
    expect(r.proximoBloco).toBeNull()
  })
  it('sem prazo', () => {
    const r = calcularRitmo(trilhaFake({ prazo: null }), new Set(), '2027-01-01')
    expect(r.estado).toBe('sem_prazo')
    expect(r.ritmo).toBeNull()
    expect(r.diasRestantes).toBeNull()
  })
  it('tempo restante e próximo bloco ignoram concluídos fora de ordem', () => {
    const t = trilhaFake({ id: 't', unidades: [[40, 30], [20]] })
    const r = calcularRitmo(t, new Set(['t-u0-b0', 't-u1-b0']), '2027-01-01')
    expect(r.tempoRestanteMin).toBe(30)
    expect(r.feitos).toBe(2)
    expect(r.blocosRestantes).toBe(1)
    expect(r.proximoBloco?.id).toBe('t-u0-b1')
  })
})
