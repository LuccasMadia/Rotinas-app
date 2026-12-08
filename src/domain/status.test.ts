import { describe, expect, it } from 'vitest'
import { statusPrazo, statusProgresso } from './status'

describe('statusProgresso', () => {
  it('verde a partir de 75%, amarelo de 50% a 74%, laranja abaixo de 50%', () => {
    expect(statusProgresso(3, 4)).toBe('verde') // 75%
    expect(statusProgresso(10, 10)).toBe('verde')
    expect(statusProgresso(74, 100)).toBe('amarelo')
    expect(statusProgresso(1, 2)).toBe('amarelo') // 50%
    expect(statusProgresso(49, 100)).toBe('laranja')
    expect(statusProgresso(0, 5)).toBe('laranja')
  })
  it('trilha sem blocos conta como 0%', () => {
    expect(statusProgresso(0, 0)).toBe('laranja')
  })
})

describe('statusPrazo', () => {
  it('vermelho com menos de 7 dias, amarelo com menos de 15, verde com 15 ou mais', () => {
    expect(statusPrazo(0)).toBe('vermelho')
    expect(statusPrazo(6)).toBe('vermelho')
    expect(statusPrazo(7)).toBe('amarelo')
    expect(statusPrazo(14)).toBe('amarelo')
    expect(statusPrazo(15)).toBe('verde')
    expect(statusPrazo(60)).toBe('verde')
  })
  it('prazo passado é vermelho; sem prazo não tem status', () => {
    expect(statusPrazo(-3)).toBe('vermelho')
    expect(statusPrazo(null)).toBeNull()
  })
})
