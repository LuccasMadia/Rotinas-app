import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { ImportV1 } from './importacao'
import { parseImport } from './importacao'
import { garantirPortal } from './portal'

const conteudo = (titulo: string) => ({ titulo, tipo: 'conteudo' as const, tags: [], saber: 's', atividade: 'a' })
const base = (frente: ImportV1['trilha']['frente']): ImportV1 => ({
  versao: 1,
  trilha: {
    titulo: 'M', frente,
    unidades: [
      { titulo: 'Unidade 1 — Escolas', blocos: [conteudo('A'), { titulo: 'Quiz', tipo: 'quiz', tags: [], quiz: [] }] },
      { titulo: 'Unidade 2', blocos: [conteudo('B'), { titulo: 'Portal U2', tipo: 'portal', tags: [] }] },
      { titulo: 'Reta final', blocos: [{ titulo: 'Revisão', tipo: 'revisao', tags: [] }, { titulo: 'Véspera', tipo: 'vespera', tags: [] }] },
    ],
  },
})

describe('garantirPortal', () => {
  it('na faculdade, põe um bloco do portal no fim de cada unidade de conteúdo que não tem', () => {
    const { dados, adicionados } = garantirPortal(base('faculdade'))
    const [u1, u2, final] = dados.trilha.unidades
    expect(adicionados).toBe(1)
    expect(u1.blocos.map((b) => b.tipo)).toEqual(['conteudo', 'quiz', 'portal'])
    expect(u1.blocos[2].titulo).toBe('Portal: aulas e exercícios da Unidade 1 — Escolas')
    expect(u1.blocos[2].atividade).toMatch(/exercícios/)
    expect(u2.blocos.filter((b) => b.tipo === 'portal')).toHaveLength(1) // não duplica
    expect(final.blocos.map((b) => b.tipo)).toEqual(['revisao', 'vespera']) // Reta final não ganha bloco
  })
  it('fora da faculdade não mexe em nada', () => {
    const d = base('kiwify')
    expect(garantirPortal(d)).toEqual({ dados: d, adicionados: 0 })
  })
})

describe('importação com o portal', () => {
  it('aceita bloco do tipo portal sem saber nem atividade', () => {
    const d = JSON.parse(readFileSync('examples/trilha-exemplo.json', 'utf8'))
    d.trilha.unidades[0].blocos.push({ titulo: 'No portal', tipo: 'portal', tags: [] })
    expect(parseImport(JSON.stringify(d)).ok).toBe(true)
  })
})
