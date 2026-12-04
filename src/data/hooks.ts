import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import type { ImportV1 } from '../domain/importacao'
import { fila, type Acao } from './filaOffline'
import { aplicarPendentes, carregarComPendentes, type Dados } from './pendentes'
import { carregarTudo, executarAcao, importarTrilha, sessaoValida } from './repo'
import { local, modoDemo } from './demo'

export { aplicarPendentes } from './pendentes'

const CHAVE = ['dados', modoDemo ? 'demo' : 'nuvem'] as const
const VAZIO: Dados = { trilhas: [], conclusoes: [] }

export function useDados(): Dados & { carregando: boolean; erro: boolean } {
  const qc = useQueryClient()
  const q = useQuery({
    queryKey: CHAVE,
    queryFn: () => local ? local.carregar() : carregarComPendentes(carregarTudo, () => fila.pendentes(), qc.getQueryData<Dados>(CHAVE)),
    staleTime: 30_000,
    networkMode: 'offlineFirst',
  })
  return { ...(q.data ?? VAZIO), carregando: q.isPending, erro: q.isError && !q.data }
}

/** Envia a fila; se algo foi enviado, recarrega do servidor. */
export async function sincronizar(qc: QueryClient): Promise<void> {
  if (local || (await fila.pendentes()).length === 0 || !(await sessaoValida())) return
  const r = await fila.processar(executarAcao)
  if (r.enviadas > 0 && r.restantes === 0) await qc.invalidateQueries({ queryKey: CHAVE })
}

export function useAcao(): (a: Acao) => void {
  const qc = useQueryClient()
  return useCallback(
    (a: Acao) => {
      qc.setQueryData<Dados>(CHAVE, (old) => aplicarPendentes(old ?? VAZIO, [a]))
      if (local) { void local.executar(a); return }
      void fila.enfileirar(a).then(() => sincronizar(qc))
    },
    [qc],
  )
}

export function useImportar(): (d: ImportV1) => Promise<string> {
  const qc = useQueryClient()
  return useCallback(
    async (d: ImportV1) => {
      const id = local ? await local.importar(d) : await importarTrilha(d)
      await qc.invalidateQueries({ queryKey: CHAVE })
      return id
    },
    [qc],
  )
}
