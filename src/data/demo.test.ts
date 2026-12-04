import { describe, expect, it } from 'vitest'
import { blocosEmOrdem } from '../domain/types'
import type { ImportV1 } from '../domain/importacao'
import { calcularSequencia } from '../domain/sequencia'
import { criarBackendLocal, dadosIniciais, importParaTrilha } from './demo'

const imp: ImportV1 = {
  versao: 1,
  trilha: {
    titulo: 'Teste', frente: 'kiwify', prazo: null,
    unidades: [
      { titulo: 'U1', blocos: [
        { titulo: 'B1', tipo: 'conteudo', duracao_min: 30, tags: ['Ler'], saber: 's', atividade: 'a' },
        { titulo: 'B2', tipo: 'quiz', duracao_min: 10, tags: ['Praticar'], quiz: [{ enunciado: 'e', alternativas: ['a', 'b', 'c', 'd'], correta: 1, explicacao: 'x' }] },
      ] },
      { titulo: 'U2', blocos: [{ titulo: 'B3', tipo: 'conteudo', duracao_min: 40, tags: [], saber: 's', atividade: 'a' }] },
    ],
  },
}

function memoria(): Storage {
  const m = new Map<string, string>()
  return {
    get length() { return m.size }, clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k),
  }
}

describe('importParaTrilha', () => {
  it('converte o JSON importado em trilha com ids estáveis e campos opcionais nulos', () => {
    const t = importParaTrilha(imp, 'x', '#0ea5e9', '2026-12-04T12:00:00Z')
    expect(t).toMatchObject({ id: 'x', titulo: 'Teste', frente: 'kiwify', prazo: null, cor: '#0ea5e9', arquivada: false })
    expect(blocosEmOrdem(t).map((b) => [b.id, b.unidadeId, b.titulo, b.duracaoMin])).toEqual([
      ['x-u0-b0', 'x-u0', 'B1', 30], ['x-u0-b1', 'x-u0', 'B2', 10], ['x-u1-b0', 'x-u1', 'B3', 40],
    ])
    const [b1, b2] = blocosEmOrdem(t)
    expect(b1).toMatchObject({ avisos: null, exercicios: null, quiz: null, saber: 's' })
    expect(b2.saber).toBe('')
    expect(b2.quiz).toHaveLength(1)
  })
})

describe('dadosIniciais', () => {
  it('traz trilhas de exemplo, prazo no futuro e histórico com 3 dias sem estudar', () => {
    const d = dadosIniciais('2026-12-04')
    expect(d.trilhas.length).toBeGreaterThanOrEqual(2)
    const fac = d.trilhas.find((t) => t.frente === 'faculdade')!
    expect(fac.prazo! > '2026-12-04').toBe(true)
    expect(d.conclusoes.length).toBeGreaterThan(0)
    const ids = new Set(d.trilhas.flatMap(blocosEmOrdem).map((b) => b.id))
    expect(d.conclusoes.every((c) => ids.has(c.blocoId))).toBe(true)
    expect(calcularSequencia(d.conclusoes, '2026-12-04').diasSemEstudar).toBe(3)
  })
})

describe('criarBackendLocal', () => {
  it('começa com os dados de exemplo e guarda ações no armazenamento', async () => {
    const s = memoria()
    const b = criarBackendLocal(s, () => '2026-12-04')
    const d0 = await b.carregar()
    expect(d0.trilhas.length).toBeGreaterThan(0)
    const t = d0.trilhas[0]
    await b.executar({ tipo: 'arquivar', trilhaId: t.id, arquivada: true })
    const outro = criarBackendLocal(s, () => '2026-12-04')
    expect((await outro.carregar()).trilhas.find((x) => x.id === t.id)!.arquivada).toBe(true)
  })

  it('importa trilha nova com a próxima cor da paleta e restaura o exemplo', async () => {
    const s = memoria()
    const b = criarBackendLocal(s, () => '2026-12-04')
    const antes = (await b.carregar()).trilhas.length
    const id = await b.importar(imp)
    const d = await b.carregar()
    expect(d.trilhas).toHaveLength(antes + 1)
    expect(d.trilhas.at(-1)!.id).toBe(id)
    expect(d.trilhas.at(-1)!.cor).not.toBe(d.trilhas.at(-2)!.cor)
    b.restaurar()
    expect((await b.carregar()).trilhas).toHaveLength(antes)
  })
})
