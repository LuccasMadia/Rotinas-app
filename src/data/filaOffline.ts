import { get, set } from 'idb-keyval'
import type { Dia } from '../domain/types'

export type Acao =
  | { tipo: 'concluir'; blocoId: string; concluidoEm: string }
  | { tipo: 'desfazer'; blocoId: string }
  | { tipo: 'tentativa'; blocoId: string; acertos: number; total: number; feitoEm: string }
  | { tipo: 'prazo'; trilhaId: string; prazo: Dia | null }
  | { tipo: 'arquivar'; trilhaId: string; arquivada: boolean }

export interface Armazenamento { get(): Promise<Acao[]>; set(a: Acao[]): Promise<void> }

export function criarFila(armazenamento: Armazenamento) {
  let processando: Promise<{ enviadas: number; restantes: number }> | null = null
  let cadeia: Promise<unknown> = Promise.resolve()
  // serializa leituras/escritas do armazenamento
  const emSerie = <T>(f: () => Promise<T>): Promise<T> => {
    const p = cadeia.then(f)
    cadeia = p.catch(() => {})
    return p
  }

  return {
    enfileirar: (a: Acao) => emSerie(async () => armazenamento.set([...(await armazenamento.get()), a])),
    pendentes: () => emSerie(() => armazenamento.get()),

    processar(executar: (a: Acao) => Promise<void>) {
      if (processando) return processando
      processando = (async () => {
        let enviadas = 0
        try {
          for (;;) {
            const [primeira] = await emSerie(() => armazenamento.get())
            if (!primeira) break
            try {
              await executar(primeira)
            } catch {
              break
            }
            await emSerie(async () => armazenamento.set((await armazenamento.get()).slice(1)))
            enviadas++
          }
          return { enviadas, restantes: (await emSerie(() => armazenamento.get())).length }
        } finally {
          processando = null
        }
      })()
      return processando
    },
  }
}

const CHAVE = 'fila-acoes'
export const fila = criarFila({
  get: async () => (await get<Acao[]>(CHAVE)) ?? [],
  set: (a) => set(CHAVE, a),
})
