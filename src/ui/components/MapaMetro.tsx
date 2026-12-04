import type { Trilha } from '../../domain/types'
import BlocoCard from './BlocoCard'
import Markdown from './Markdown'

export default function MapaMetro({ trilha, concluidoEm, abertos, proximoId, onToggle }: {
  trilha: Trilha; concluidoEm: Map<string, string>; abertos: Set<string>; proximoId: string | null
  onToggle: (blocoId: string) => void
}) {
  const unidades = [...trilha.unidades].sort((a, b) => a.ordem - b.ordem)
  return (
    <div className="flex flex-col gap-6">
      {unidades.map((u) => (
        <section key={u.id}>
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">{u.titulo}</h2>
          {u.resumo && (
            <details className="mb-3 rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
              <summary className="min-h-11 cursor-pointer py-2 font-medium">Resumo da unidade</summary>
              <div className="text-sm"><Markdown>{u.resumo}</Markdown></div>
            </details>
          )}
          <ol className="relative">
            {[...u.blocos].sort((a, b) => a.ordem - b.ordem).map((b, i, arr) => {
              const feito = concluidoEm.has(b.id)
              const proximo = b.id === proximoId
              return (
                <li key={b.id} id={`bloco-${b.id}`} className="relative flex gap-4 pb-4">
                  {i < arr.length - 1 && (
                    <span aria-hidden className="absolute left-[11px] top-7 h-full w-1 rounded"
                      style={{ background: feito ? trilha.cor : undefined }}
                      data-linha={feito ? 'feita' : 'pendente'} />
                  )}
                  <span aria-hidden
                    className={`relative z-10 mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-4 text-[10px] font-bold text-white ${
                      proximo ? 'ring-4 ring-indigo-200 dark:ring-indigo-900' : ''} ${feito ? '' : 'bg-white dark:bg-slate-950'}`}
                    style={{ borderColor: feito || proximo ? trilha.cor : '#94a3b8', background: feito ? trilha.cor : undefined }}>
                    {feito ? '✓' : ''}
                  </span>
                  <div className={`min-w-0 flex-1 rounded-2xl border bg-white p-3 dark:bg-slate-900 ${
                    proximo ? 'border-indigo-400 shadow-md dark:border-indigo-600' : 'border-slate-200 dark:border-slate-800'}`}>
                    {proximo && <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">Próximo</p>}
                    <BlocoCard bloco={b} trilha={trilha} concluidoEm={concluidoEm.get(b.id) ?? null}
                      aberto={abertos.has(b.id)} onToggle={() => onToggle(b.id)} />
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
      ))}
    </div>
  )
}
