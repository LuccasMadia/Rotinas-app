import { useQueryClient } from '@tanstack/react-query'
import { local } from '../data/demo'

/** Faixa do modo demonstração: deixa claro que os dados ficam só neste navegador. */
export default function AvisoDemo() {
  const qc = useQueryClient()
  const backend = local
  if (!backend) return null
  const restaurar = () => {
    if (!window.confirm('Apagar o que você fez e voltar aos dados de exemplo?')) return
    backend.restaurar()
    void qc.invalidateQueries({ queryKey: ['dados'] })
  }
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-200">
      <span><strong>Modo demonstração</strong> — sem banco de dados; tudo fica salvo só neste navegador.</span>
      <button type="button" onClick={restaurar} className="min-h-9 rounded-lg px-2 font-medium underline">
        Restaurar exemplo
      </button>
    </div>
  )
}
