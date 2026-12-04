import type { Conclusao, Trilha } from '../domain/types'
import type { Acao } from './filaOffline'

export interface Dados { trilhas: Trilha[]; conclusoes: Conclusao[] }

/** Aplica ações (ainda não confirmadas pelo servidor) sobre os dados, sem mutar o original. */
export function aplicarPendentes(dados: Dados, acoes: Acao[]): Dados {
  let { trilhas, conclusoes } = dados
  for (const a of acoes) {
    switch (a.tipo) {
      case 'concluir':
        if (!conclusoes.some((c) => c.blocoId === a.blocoId)) {
          conclusoes = [...conclusoes, { blocoId: a.blocoId, concluidoEm: a.concluidoEm }]
        }
        break
      case 'desfazer':
        conclusoes = conclusoes.filter((c) => c.blocoId !== a.blocoId)
        break
      case 'prazo':
        trilhas = trilhas.map((t) => (t.id === a.trilhaId ? { ...t, prazo: a.prazo } : t))
        break
      case 'arquivar':
        trilhas = trilhas.map((t) => (t.id === a.trilhaId ? { ...t, arquivada: a.arquivada } : t))
        break
      case 'tentativa':
        break
    }
  }
  return { trilhas, conclusoes }
}

/**
 * Carrega do servidor e aplica as pendências da fila. Sem conexão, usa os dados anteriores
 * (cache persistido) com as pendências, para nada feito offline "sumir" ao recarregar.
 */
export async function carregarComPendentes(
  carregar: () => Promise<Dados>, pendentes: () => Promise<Acao[]>, anterior: Dados | undefined,
): Promise<Dados> {
  let base: Dados
  try {
    base = await carregar()
  } catch (e) {
    if (!anterior) throw e
    base = anterior
  }
  return aplicarPendentes(base, await pendentes())
}
