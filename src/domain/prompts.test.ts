import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { extrairPrompts } from './prompts'

describe('extrairPrompts', () => {
  const ps = extrairPrompts(readFileSync('docs/prompt-gerar-trilha.md', 'utf8'))
  it('acha as três seções, com o resumo antes da trilha', () => {
    expect(ps.map((p) => p.titulo)).toEqual([
      '1. Resumo completo dos PDFs', '2. Montar a trilha a partir do resumo', '3. Curso sem PDF (Kiwify, inglês)',
    ])
  })
  it('texto para copiar sem marcadores de citação', () => {
    for (const p of ps) expect(p.texto).not.toMatch(/^> /m)
  })
  it('o prompt do resumo pede a leitura completa dos PDFs, sem JSON', () => {
    expect(ps[0].texto).toContain('Leia TODOS os PDFs')
    expect(ps[0].texto).not.toContain('"versao"')
  })
  it('o prompt da trilha traz o exemplo JSON com o resumo da unidade', () => {
    expect(ps[1].texto).toContain('"versao": 1')
    expect(ps[1].texto).toContain('"resumo"')
    expect(ps[2].texto).toContain('[COLE AQUI A LISTA DE MÓDULOS E AULAS]')
  })
  it('nenhum prompt fala de tempo de estudo e todos pedem para não dar conselhos de rotina', () => {
    for (const p of ps) {
      expect(p.texto).not.toMatch(/duracao_min|horas|min\b|12x36|ritmo/i)
      expect(p.texto).toContain('Não dê conselhos sobre sono')
    }
  })
})
