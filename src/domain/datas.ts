import type { Dia } from './types'

const FUSO = 'America/Sao_Paulo'
const formatador = new Intl.DateTimeFormat('en-CA', { timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit' })

/** Dia de calendário (YYYY-MM-DD) do instante no fuso de São Paulo. */
export function diaSP(instante: Date | string): Dia {
  return formatador.format(typeof instante === 'string' ? new Date(instante) : instante)
}

export function hojeSP(agora: Date = new Date()): Dia {
  return diaSP(agora)
}

function utc(dia: Dia): number {
  const [a, m, d] = dia.split('-').map(Number)
  return Date.UTC(a, m - 1, d)
}

/** `ate - de` em dias inteiros. */
export function diffDias(de: Dia, ate: Dia): number {
  return Math.round((utc(ate) - utc(de)) / 86_400_000)
}

export function somarDias(dia: Dia, n: number): Dia {
  return new Date(utc(dia) + n * 86_400_000).toISOString().slice(0, 10)
}
