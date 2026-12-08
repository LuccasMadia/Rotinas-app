import type { CSSProperties } from 'react'

const sombra = 'shadow-[0_1px_2px_rgb(var(--sombra)/.06),0_10px_30px_-14px_rgb(var(--sombra)/.25)]'

export const card = `rounded-3xl border border-borda bg-cartao p-5 ${sombra}`
export const botao =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-terra px-5 py-2 font-bold text-sobre-terra shadow-sm transition hover:brightness-110 active:scale-[.97] disabled:opacity-50 disabled:active:scale-100'
export const botaoSec =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-2 border-borda bg-cartao px-5 py-2 font-bold transition hover:border-terra hover:text-terra-texto active:scale-[.97]'
export const titulo = 'font-serif text-3xl font-semibold tracking-tight'
export const sutil = 'text-sm text-suave'
export const etiqueta = 'text-xs font-extrabold uppercase tracking-[0.12em] text-suave'
export const link = 'font-bold text-terra-texto underline decoration-2 underline-offset-4'
export const chip = 'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold'

/** Atraso escalonado da animação `surgir` (use junto com a classe `surgir`). */
export const atraso = (i: number) => ({ '--i': i }) as CSSProperties
