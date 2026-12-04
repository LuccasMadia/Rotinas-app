import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { extrairPrompts } from './prompts'

describe('extrairPrompts', () => {
  const ps = extrairPrompts(readFileSync('docs/prompt-gerar-trilha.md', 'utf8'))
  it('acha as duas seções', () => {
    expect(ps.map((p) => p.titulo)).toEqual(['1. Matéria da faculdade (com PDFs)', '2. Curso sem PDF (Kiwify, inglês)'])
  })
  it('texto para copiar sem marcadores de citação e com o exemplo JSON', () => {
    expect(ps[0].texto.startsWith('Sou estudante EAD')).toBe(true)
    expect(ps[0].texto).not.toMatch(/^> /m)
    expect(ps[0].texto).toContain('"versao": 1')
    expect(ps[1].texto).toContain('[COLE AQUI A LISTA DE MÓDULOS E AULAS]')
  })
})
