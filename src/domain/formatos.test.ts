import { describe, expect, it } from 'vitest'
import { formatarDiaCurto, horaSP, plural, saudacao } from './formatos'

describe('formatos', () => {
  it('formatarDiaCurto', () => {
    expect(formatarDiaCurto('2026-12-04')).toBe('04/12')
  })
  it('plural', () => {
    expect(plural(1, 'dia', 'dias')).toBe('1 dia')
    expect(plural(3, 'dia', 'dias')).toBe('3 dias')
  })
})

describe('saudacao', () => {
  it('muda conforme a hora em São Paulo', () => {
    expect(saudacao(5)).toBe('Bom dia')
    expect(saudacao(11)).toBe('Bom dia')
    expect(saudacao(12)).toBe('Boa tarde')
    expect(saudacao(17)).toBe('Boa tarde')
    expect(saudacao(18)).toBe('Boa noite')
    expect(saudacao(2)).toBe('Boa noite')
  })
  it('horaSP lê a hora no fuso de São Paulo', () => {
    expect(horaSP(new Date('2026-12-08T13:30:00Z'))).toBe(10)
    expect(horaSP(new Date('2026-12-08T02:00:00Z'))).toBe(23)
  })
})
