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
    <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-dashed border-mel-borda bg-mel-clara px-4 py-2 text-sm text-mel">
      <span><strong>Modo demonstração</strong> · sem banco de dados, tudo fica salvo só neste navegador.</span>
      <button type="button" onClick={restaurar} className="min-h-9 rounded-full px-2 font-bold underline underline-offset-4">
        Restaurar exemplo
      </button>
    </div>
  )
}
