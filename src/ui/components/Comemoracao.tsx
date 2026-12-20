import type { CSSProperties } from 'react'

const CORES = ['var(--terra)', 'var(--salvia)', 'var(--st-amarelo)']
const CONFETES = Array.from({ length: 12 }, (_, i) => {
  const angulo = (i / 12) * 2 * Math.PI
  const raio = i % 2 ? 46 : 32
  return { '--x': `${Math.cos(angulo) * raio}px`, '--y': `${Math.sin(angulo) * raio}px`, background: CORES[i % 3] } as CSSProperties
})

/** Selo que se desenha, com confetes, logo depois de concluir um bloco. */
export default function Comemoracao({ texto }: { texto: string }) {
  return (
    <div role="status" className="comemorar flex items-center gap-4 rounded-2xl bg-salvia-clara p-4 text-salvia">
      <span aria-hidden className="relative grid h-12 w-12 shrink-0 place-items-center">
        {CONFETES.map((estilo, i) => <span key={i} className="confete" style={estilo} />)}
        <svg viewBox="0 0 48 48" className="pulo h-12 w-12">
          <circle cx="24" cy="24" r="22" fill="currentColor" />
          <path d="M14 25l7 7 14-15" pathLength={1} className="riscar" fill="none" stroke="var(--cartao)" strokeWidth="5"
            strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="font-serif text-xl font-semibold">{texto}</span>
    </div>
  )
}
