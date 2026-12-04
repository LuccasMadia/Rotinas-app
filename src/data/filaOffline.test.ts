import { describe, expect, it } from 'vitest'
import { criarFila, type Acao } from './filaOffline'

function memoria() {
  let dados: Acao[] = []
  return { get: async () => dados, set: async (a: Acao[]) => { dados = a } }
}
const concluir = (id: string): Acao => ({ tipo: 'concluir', blocoId: id, concluidoEm: '2026-12-04T15:00:00Z' })

describe('fila offline', () => {
  it('envia em ordem e para na primeira falha, mantendo o resto', async () => {
    const fila = criarFila(memoria())
    for (const id of ['1', '2', '3']) await fila.enfileirar(concluir(id))
    const enviadas: string[] = []
    const r = await fila.processar(async (a) => {
      if (a.tipo === 'concluir' && a.blocoId === '2') throw new Error('offline')
      enviadas.push((a as { blocoId: string }).blocoId)
    })
    expect(r).toEqual({ enviadas: 1, restantes: 2 })
    expect(enviadas).toEqual(['1'])
    expect((await fila.pendentes()).map((a) => (a as { blocoId: string }).blocoId)).toEqual(['2', '3'])
    expect(await fila.processar(async () => {})).toEqual({ enviadas: 2, restantes: 0 })
  })

  it('sobrevive a um recarregamento (nova fila, mesmo armazenamento)', async () => {
    const arm = memoria()
    await criarFila(arm).enfileirar(concluir('x'))
    expect(await criarFila(arm).pendentes()).toEqual([concluir('x')])
  })

  it('não processa duas vezes ao mesmo tempo', async () => {
    const fila = criarFila(memoria())
    await fila.enfileirar(concluir('1'))
    let chamadas = 0
    const lento = async () => { chamadas++; await new Promise((r) => setTimeout(r, 10)) }
    await Promise.all([fila.processar(lento), fila.processar(lento)])
    expect(chamadas).toBe(1)
  })
})
