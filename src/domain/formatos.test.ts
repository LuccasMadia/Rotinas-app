import { describe, expect, it } from 'vitest'
import { formatarDiaCurto, plural } from './formatos'

describe('formatos', () => {
  it('formatarDiaCurto', () => {
    expect(formatarDiaCurto('2026-12-04')).toBe('04/12')
  })
  it('plural', () => {
    expect(plural(1, 'dia', 'dias')).toBe('1 dia')
    expect(plural(3, 'dia', 'dias')).toBe('3 dias')
  })
})
