import type { Dia, Frente } from './types'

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
