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

const FMT_HORA = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', hour: 'numeric', hourCycle: 'h23' })

/** Hora (0–23) em São Paulo. */
export function horaSP(agora: Date = new Date()): number {
  return Number(FMT_HORA.format(agora)) % 24
}

export function saudacao(hora: number): string {
  if (hora >= 5 && hora < 12) return 'Bom dia'
  if (hora >= 12 && hora < 18) return 'Boa tarde'
  return 'Boa noite'
}
