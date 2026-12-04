export default function AnelProgresso({ feitos, total, tamanho = 56, cor = '#6366f1' }: {
  feitos: number; total: number; tamanho?: number; cor?: string
}) {
  const esp = Math.max(4, tamanho / 9)
  const r = (tamanho - esp) / 2
  const circ = 2 * Math.PI * r
  const frac = total ? feitos / total : 0
  return (
    <svg width={tamanho} height={tamanho} viewBox={`0 0 ${tamanho} ${tamanho}`} role="img"
      aria-label={`${feitos} de ${total} blocos concluídos`} className="shrink-0">
      <circle cx={tamanho / 2} cy={tamanho / 2} r={r} fill="none" strokeWidth={esp}
        className="stroke-slate-200 dark:stroke-slate-800" />
      <circle cx={tamanho / 2} cy={tamanho / 2} r={r} fill="none" strokeWidth={esp} stroke={cor}
        strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * (1 - frac)}
        transform={`rotate(-90 ${tamanho / 2} ${tamanho / 2})`} />
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle"
        className="fill-current text-[11px] font-semibold" style={{ fontSize: tamanho / 4.2 }}>
        {Math.round(frac * 100)}%
      </text>
    </svg>
  )
}
