import { z } from 'zod'
import type { Dia, Frente, Questao, Tag, TipoBloco } from './types'

export interface BlocoImport {
  titulo: string; tipo: TipoBloco; duracao_min: number; tags: Tag[]
  saber?: string; atividade?: string; avisos?: string; exercicios?: string; quiz?: Questao[]
}
export interface ImportV1 {
  versao: 1
  trilha: { titulo: string; frente: Frente; prazo?: Dia | null; unidades: { titulo: string; blocos: BlocoImport[] }[] }
}

const texto = z.string().trim().min(1, 'vazio')

const questao = z
  .object({
    enunciado: texto,
    alternativas: z.array(texto).min(4, 'precisa de 4 ou 5 alternativas').max(5, 'precisa de 4 ou 5 alternativas'),
    correta: z.number().int('deve ser um número inteiro'),
    explicacao: texto,
  })
  .superRefine((q, ctx) => {
    if (q.correta < 0 || q.correta >= q.alternativas.length) {
      ctx.addIssue({ code: 'custom', path: ['correta'], message: 'fora das alternativas' })
    }
  })

const bloco = z
  .object({
    titulo: texto,
    tipo: z.enum(['conteudo', 'quiz', 'revisao', 'simulado', 'vespera'], 'tipo desconhecido'),
    duracao_min: z.number().int('deve ser inteiro').min(5, 'entre 5 e 120').max(120, 'entre 5 e 120'),
    tags: z.array(z.enum(['Ler', 'iPad', 'Praticar'], 'tag desconhecida (use Ler, iPad ou Praticar)')),
    saber: z.string().optional(),
    atividade: z.string().optional(),
    avisos: z.string().optional(),
    exercicios: z.string().optional(),
    quiz: z.array(questao).optional(),
  })
  .superRefine((b, ctx) => {
    const falta = (campo: string) => ctx.addIssue({ code: 'custom', path: [campo], message: 'FALTA' })
    if (b.tipo === 'conteudo') {
      if (!b.saber?.trim()) falta('saber')
      if (!b.atividade?.trim()) falta('atividade')
    }
    if (b.tipo === 'quiz' && !b.quiz?.length) falta('quiz')
  })

const diaValido = (s: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false
  const d = new Date(s + 'T00:00:00Z')
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s
}

const schema = z.object({
  versao: z.literal(1, 'versão deve ser 1'),
  trilha: z.object({
    titulo: texto,
    frente: z.enum(['faculdade', 'kiwify', 'ingles', 'outro'], 'use faculdade, kiwify, ingles ou outro'),
    prazo: z.string().refine(diaValido, 'use o formato AAAA-MM-DD').nullable().optional(),
    unidades: z
      .array(z.object({ titulo: texto, blocos: z.array(bloco).min(1, 'precisa de pelo menos 1 bloco') }))
      .min(1, 'precisa de pelo menos 1 unidade'),
  }),
})

/** Candidatos a JSON, do mais literal ao mais tolerante (texto do chat com cercas/frases em volta). */
function candidatosJson(bruto: string): string[] {
  const s = bruto.trim()
  const lista = [s]
  const ini = s.indexOf('{')
  const fim = s.lastIndexOf('}')
  // cobre cercas ```json e frases em volta sem olhar para ``` dentro dos campos Markdown
  if (ini >= 0 && fim > ini) lista.push(s.slice(ini, fim + 1))
  return lista
}

function valorEm(raiz: unknown, caminho: PropertyKey[]): unknown {
  let atual: unknown = raiz
  for (const k of caminho) {
    if (atual == null || typeof atual !== 'object') return undefined
    atual = (atual as Record<PropertyKey, unknown>)[k]
  }
  return atual
}

function mensagem(issue: z.core.$ZodIssue, raiz: unknown): string {
  const caminho = issue.path
  const partes: string[] = []
  let campo: string | null = null
  for (let i = 0; i < caminho.length; i++) {
    const k = caminho[i]
    const prox = caminho[i + 1]
    if (k === 'unidades' && typeof prox === 'number') { partes.push(`unidade ${prox + 1}`); i++ }
    else if (k === 'blocos' && typeof prox === 'number') { partes.push(`bloco ${prox + 1}`); i++ }
    else if (k === 'quiz' && typeof prox === 'number') { partes.push(`questão ${prox + 1}`); i++ }
    else if (k === 'alternativas' && typeof prox === 'number') { partes.push(`alternativa ${prox + 1}`); i++ }
    else if (k === 'tags' && typeof prox === 'number') { partes.push(`tag ${prox + 1}`); i++ }
    else if (k !== 'trilha') campo = String(k)
  }
  const onde = partes.length ? partes.join(', ') + ': ' : ''
  const ausente = issue.message === 'FALTA' || (issue.code === 'invalid_type' && valorEm(raiz, caminho) === undefined)
  if (ausente) return `${onde}falta \`${campo ?? caminho.at(-1)?.toString()}\``
  return `${onde}${campo ? `\`${campo}\` ` : ''}${issue.message}`
}

export function parseImport(entrada: string): { ok: true; dados: ImportV1 } | { ok: false; erros: string[] } {
  let bruto: unknown
  let lido = false
  for (const c of candidatosJson(entrada)) {
    try {
      bruto = JSON.parse(c)
      lido = true
      break
    } catch {
      // tenta o próximo candidato
    }
  }
  if (!lido) return { ok: false, erros: ['O texto não é um JSON válido.'] }
  const r = schema.safeParse(bruto)
  if (r.success) return { ok: true, dados: r.data as ImportV1 }
  return { ok: false, erros: [...new Set(r.error.issues.map((i) => mensagem(i, bruto)))] }
}

export function resumoImport(d: ImportV1): { unidades: number; blocos: number; minutosTotais: number } {
  const blocos = d.trilha.unidades.flatMap((u) => u.blocos)
  return {
    unidades: d.trilha.unidades.length,
    blocos: blocos.length,
    minutosTotais: blocos.reduce((s, b) => s + b.duracao_min, 0),
  }
}
