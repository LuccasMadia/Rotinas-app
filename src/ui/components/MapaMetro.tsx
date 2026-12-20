import type { Trilha } from '../../domain/types'
import { atraso, etiqueta } from '../estilo'
import BlocoCard from './BlocoCard'
import Markdown from './Markdown'

/** `aberto` é a única parte aberta: o id de um bloco ou `resumo:<id da unidade>`. */
export default function MapaMetro({ trilha, concluidoEm, aberto, proximoId, onToggle, comemorando, onConcluir, onDesfazer }: {
  trilha: Trilha; concluidoEm: Map<string, string>; aberto: string | null; proximoId: string | null
  onToggle: (chave: string) => void
  comemorando: string | null; onConcluir: (blocoId: string) => void; onDesfazer: () => void
}) {
  const unidades = [...trilha.unidades].sort((a, b) => a.ordem - b.ordem)
  let n = 0
  return (
    <div className="flex flex-col gap-8">
      {unidades.map((u) => {
        const blocos = [...u.blocos].sort((a, b) => a.ordem - b.ordem)
        const feitos = blocos.filter((b) => concluidoEm.has(b.id)).length
        return (
          <section key={u.id}>
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <h2 className="font-serif text-xl font-semibold">{u.titulo}</h2>
              <span className={etiqueta}>{feitos}/{blocos.length}</span>
            </div>
            {u.resumo && (
              <div id={`resumo:${u.id}`} className="mb-4 scroll-mt-4 rounded-3xl border border-borda bg-cartao p-4">
                <button type="button" aria-expanded={aberto === `resumo:${u.id}`} onClick={() => onToggle(`resumo:${u.id}`)}
                  className="flex min-h-11 w-full items-center gap-2 text-left font-bold">
                  <span aria-hidden>📝</span>Resumo da unidade
                  <span aria-hidden className={`ml-auto text-suave transition-transform duration-300 ${aberto === `resumo:${u.id}` ? 'rotate-90' : ''}`}>▸</span>
                </button>
                {aberto === `resumo:${u.id}` && <div className="surgir text-sm"><Markdown>{u.resumo}</Markdown></div>}
              </div>
            )}
            <ol className="relative">
              {blocos.map((b, i) => {
                const feito = concluidoEm.has(b.id)
                const proximo = b.id === proximoId
                return (
                  <li key={b.id} id={`bloco-${b.id}`} className="surgir relative flex scroll-mt-4 gap-4 pb-4" style={atraso(Math.min(n++, 10))}>
                    {i < blocos.length - 1 && (
                      <span aria-hidden className="absolute left-[13px] top-8 h-full w-1 rounded-full transition-colors duration-500"
                        style={{ background: feito ? trilha.cor : undefined }}
                        data-linha={feito ? 'feita' : 'pendente'} />
                    )}
                    <span aria-hidden
                      className={`relative z-10 mt-2 grid h-7 w-7 shrink-0 place-items-center rounded-full border-4 text-xs font-extrabold text-white transition-colors ${
                        proximo ? 'brilho' : ''} ${feito ? 'pulo' : 'bg-cartao'}`}
                      style={{ borderColor: feito || proximo ? trilha.cor : 'var(--borda)', background: feito ? trilha.cor : undefined }}>
                      {feito ? '✓' : ''}
                    </span>
                    <div className={`min-w-0 flex-1 rounded-3xl border bg-cartao p-4 transition ${
                      proximo ? 'border-2 shadow-[0_10px_30px_-12px_rgb(var(--sombra)/.35)]' : 'border-borda'}`}
                      style={proximo ? { borderColor: trilha.cor } : undefined}>
                      {proximo && <p className={`${etiqueta} mb-1 !text-terra-texto`}>✨ Próximo</p>}
                      <BlocoCard bloco={b} trilha={trilha} concluidoEm={concluidoEm.get(b.id) ?? null}
                        aberto={aberto === b.id} onToggle={() => onToggle(b.id)}
                        comemorando={comemorando === b.id} onConcluir={() => onConcluir(b.id)} onDesfazer={onDesfazer} />
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>
        )
      })}
    </div>
  )
}
