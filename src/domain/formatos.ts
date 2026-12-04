import type { Dia, Frente } from './types'

export function formatarMinutos(min: number): string {
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, '0')}`
}

export function formatarDiaCurto(dia: Dia): string {
  const [, m, d] = dia.split('-')
  return `${d}/${m}`
}

export function plural(n: number, um: string, varios: string): string {
  return `${n} ${n === 1 ? um : varios}`
}

export const NOME_FRENTE: Record<Frente, string> = {
  faculdade: 'Faculdade', kiwify: 'Kiwify', ingles: 'Inglês', outro: 'Outro',
}
