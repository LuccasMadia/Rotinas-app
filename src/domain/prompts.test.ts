import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { extrairPrompts } from './prompts'

describe('extrairPrompts', () => {
  const ps = extrairPrompts(readFileSync('docs/prompt-gerar-trilha.md', 'utf8'))
  const [faculdade, curso] = ps

  it('acha as duas seções: faculdade e curso online', () => {
    expect(ps.map((p) => p.titulo)).toEqual(['1. Matéria da faculdade (PDFs)', '2. Curso online (Kiwify e outras plataformas)'])
  })
  it('texto para copiar sem marcadores de citação', () => {
    for (const p of ps) expect(p.texto).not.toMatch(/^> /m)
  })
  it('faculdade: um prompt só, sem nada para preencher, com resumo completo e o JSON', () => {
    expect(faculdade.texto).not.toMatch(/\[[A-ZÇÃÕ ]{4,}/) // sem [COLCHETES] para trocar
    expect(faculdade.texto).toContain('Leia TODOS os PDFs')
    expect(faculdade.texto).toContain('nome da matéria')
    expect(faculdade.texto).toContain('"resumo"')
    expect(faculdade.texto).toContain('"versao": 1')
    expect(faculdade.texto).toContain('"tipo": "portal"')
    expect(faculdade.texto).toMatch(/fiel ao PDF original/)
    expect(faculdade.texto).toMatch(/tabelas Markdown/)
  })
  it('curso: Claude lê a guia aberta no navegador, sem clicar em nada que mude o curso', () => {
    expect(curso.texto).not.toMatch(/\[[A-ZÇÃÕ ]{4,}/)
    expect(curso.texto).toMatch(/guia/)
    expect(curso.texto).toMatch(/Não marque aulas como assistidas/)
    expect(curso.texto).toContain('"versao": 1')
  })
  it('anotações no iPad são sugestões, e nenhum prompt fala de tempo ou dá conselhos de rotina', () => {
    for (const p of ps) {
      expect(p.texto).toMatch(/sugestão/i)
      expect(p.texto).not.toMatch(/duracao_min|horas|min\b|12x36|ritmo/i)
      expect(p.texto).toContain('Não dê conselhos sobre sono')
    }
  })
})
