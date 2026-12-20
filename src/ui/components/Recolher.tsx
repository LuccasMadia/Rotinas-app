import { useEffect, useState, type ReactNode } from 'react'
import { RECOLHER_MS, semMovimento } from '../movimento'

/** Abre e fecha deslizando; ao fechar, só tira o conteúdo da página quando a animação termina. */
export default function Recolher({ aberto, children }: { aberto: boolean; children: ReactNode }) {
  const [montado, setMontado] = useState(aberto)
  if (aberto && !montado) setMontado(true)
  useEffect(() => {
    if (aberto || !montado) return
    if (semMovimento()) { setMontado(false); return }
    const t = setTimeout(() => setMontado(false), RECOLHER_MS)
    return () => clearTimeout(t)
  }, [aberto, montado])

  if (!aberto && !montado) return null
  return (
    <div className={`recolher ${aberto ? '' : 'recolher-fechando'}`} aria-hidden={!aberto || undefined}>
      <div className="-m-1 min-h-0 overflow-hidden p-1">{children}</div>
    </div>
  )
}
