import { describe, expect, it } from 'vitest'
import { formatarDiaCurto, formatarMinutos, plural } from './formatos'

describe('formatos', () => {
  it('formatarMinutos', () => {
    expect(formatarMinutos(45)).toBe('45 min')
    expect(formatarMinutos(60)).toBe('1h')
    expect(formatarMinutos(345)).toBe('5h45')
    expect(formatarMinutos(125)).toBe('2h05')
  })
  it('formatarDiaCurto', () => {
    expect(formatarDiaCurto('2026-12-04')).toBe('04/12')
  })
  it('plural', () => {
    expect(plural(1, 'dia', 'dias')).toBe('1 dia')
    expect(plural(3, 'dia', 'dias')).toBe('3 dias')
  })
})
