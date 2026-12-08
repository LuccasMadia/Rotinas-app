import { plural } from '../../domain/formatos'
import { statusPrazo } from '../../domain/status'

const ICONE = { vermelho: '⏰', amarelo: '⏳', verde: '🗓️' } as const

/** Dias até a prova com a cor do status: vermelho < 7, amarelo < 15, verde ≥ 15. */
export default function SeloPrazo({ dias, passou = false, grande = false }: { dias: number | null; passou?: boolean; grande?: boolean }) {
  const status = passou ? 'vermelho' : statusPrazo(dias)
  if (!status || dias === null) return null
  return (
    <span data-status={status}
      className={`inline-flex items-center gap-1 rounded-full font-bold ${grande ? 'px-3 py-1 text-sm' : 'px-2.5 py-0.5 text-xs'}`}
      style={{ background: `var(--st-${status}-clara)`, color: `var(--st-${status}-texto)` }}>
      <span aria-hidden>{ICONE[status]}</span>
      <span>{passou ? 'Prazo passou' : plural(dias, 'dia', 'dias')}</span>
    </span>
  )
}
