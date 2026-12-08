export type StatusProgresso = 'verde' | 'amarelo' | 'laranja'
export type StatusPrazo = 'verde' | 'amarelo' | 'vermelho'

/** Quanto da matéria já foi concluído: verde ≥ 75%, amarelo ≥ 50%, laranja abaixo disso. */
export function statusProgresso(feitos: number, total: number): StatusProgresso {
  const frac = total > 0 ? feitos / total : 0
  if (frac >= 0.75) return 'verde'
  if (frac >= 0.5) return 'amarelo'
  return 'laranja'
}

/** Dias até a prova: vermelho < 7 (ou já passou), amarelo < 15, verde ≥ 15. Sem prazo, sem status. */
export function statusPrazo(dias: number | null): StatusPrazo | null {
  if (dias === null) return null
  if (dias < 7) return 'vermelho'
  if (dias < 15) return 'amarelo'
  return 'verde'
}
