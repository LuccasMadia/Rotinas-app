import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { parseImport, resumoImport } from './importacao'

const exemplo = readFileSync('examples/trilha-exemplo.json', 'utf8')
const obj = () => JSON.parse(exemplo)
const erros = (texto: string) => {
  const r = parseImport(texto)
  if (r.ok) throw new Error('esperava erro')
  return r.erros
}

describe('parseImport', () => {
  it('aceita o exemplo e resume', () => {
    const r = parseImport(exemplo)
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(resumoImport(r.dados)).toEqual({ unidades: 3, blocos: 11, minutosTotais: 345 })
  })
  it('aceita JSON envolto em cercas e texto do chat', () => {
    const r = parseImport('Aqui está:\n```json\n' + exemplo + '\n```\nBons estudos!')
    expect(r.ok).toBe(true)
  })
  it('aceita JSON com frase em volta, sem cercas', () => {
    expect(parseImport('Segue o JSON: ' + exemplo + ' Fim.').ok).toBe(true)
  })
  it('aponta campo faltando com caminho em português', () => {
    const d = obj()
    delete d.trilha.unidades[1].blocos[2].saber
    expect(erros(JSON.stringify(d))).toContain('unidade 2, bloco 3: falta `saber`')
  })
  it('aponta correta fora das alternativas', () => {
    const d = obj()
    d.trilha.unidades[0].blocos[3].quiz[0].correta = 7
    const e = erros(JSON.stringify(d))
    expect(e.some((m) => m.includes('questão 1') && m.includes('correta'))).toBe(true)
  })
  it('rejeita texto que não é JSON', () => {
    expect(erros('{oops')).toEqual(['O texto não é um JSON válido.'])
  })
  it('rejeita prazo fora do formato AAAA-MM-DD', () => {
    const d = obj()
    d.trilha.prazo = '15/02/2027'
    expect(erros(JSON.stringify(d)).some((m) => m.includes('prazo'))).toBe(true)
  })
  it('aceita trilha sem prazo', () => {
    const d = obj()
    delete d.trilha.prazo
    expect(parseImport(JSON.stringify(d)).ok).toBe(true)
  })
  it('exige quiz em bloco do tipo quiz', () => {
    const d = obj()
    delete d.trilha.unidades[0].blocos[3].quiz
    expect(erros(JSON.stringify(d))).toContain('unidade 1, bloco 4: falta `quiz`')
  })
})

describe('prompt fixo', () => {
  it('o exemplo de JSON dentro de docs/prompt-gerar-trilha.md é válido', () => {
    const md = readFileSync('docs/prompt-gerar-trilha.md', 'utf8')
    const bloco = md.match(/```json\n([\s\S]*?)```/)
    expect(bloco).not.toBeNull()
    const r = parseImport(bloco![1])
    expect(r.ok ? [] : r.erros).toEqual([])
  })
})

describe('cercas de código dentro do Markdown', () => {
  const comCodigo = () => {
    const d = JSON.parse(exemplo)
    d.trilha.unidades[1].blocos[1].exercicios = 'Rode:\n```python\nprint(1)\n```\nPronto.'
    return JSON.stringify(d, null, 2)
  }
  it('aceita JSON cru com ``` dentro de um campo', () => {
    expect(parseImport(comCodigo()).ok).toBe(true)
  })
  it('aceita o mesmo JSON envolto em cerca ```json', () => {
    expect(parseImport('Segue:\n```json\n' + comCodigo() + '\n```\nAbraço').ok).toBe(true)
  })
})
