import type { CSSProperties } from 'react'

export default function AnelProgresso({ feitos, total, tamanho = 56, cor = 'var(--terra)' }: {
  feitos: number; total: number; tamanho?: number; cor?: string
}) {
  const esp = Math.max(5, tamanho / 8)
  const r = (tamanho - esp) / 2
  const circ = 2 * Math.PI * r
  const frac = total ? feitos / total : 0
  const meio = tamanho / 2
  return (
    <svg width={tamanho} height={tamanho} viewBox={`0 0 ${tamanho} ${tamanho}`} role="img"
      aria-label={`${feitos} de ${total} blocos concluídos`} className="shrink-0">
      <circle cx={meio} cy={meio} r={r} fill="none" strokeWidth={esp} style={{ stroke: 'var(--borda)' }} />
      {/* o anel "enche" ao aparecer: a animação parte do vazio (--circ) até o valor atual */}
      <circle cx={meio} cy={meio} r={r} fill="none" strokeWidth={esp} stroke={cor} className="encher"
        strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - frac)}
        style={{ '--circ': circ } as CSSProperties}
        transform={`rotate(-90 ${meio} ${meio})`} />
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle"
        className="fill-current font-extrabold" style={{ fontSize: tamanho / 4.3 }}>
        {Math.round(frac * 100)}%
      </text>
    </svg>
  )
}
