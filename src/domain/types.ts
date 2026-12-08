export type Frente = 'faculdade' | 'kiwify' | 'ingles' | 'outro'
export type TipoBloco = 'conteudo' | 'quiz' | 'revisao' | 'simulado' | 'vespera' | 'portal'
export type Tag = 'Ler' | 'iPad' | 'Praticar'
export type Dia = string // 'YYYY-MM-DD'

export interface Questao { enunciado: string; alternativas: string[]; correta: number; explicacao: string }
export interface Bloco {
  id: string; trilhaId: string; unidadeId: string; ordem: number; titulo: string
  tipo: TipoBloco; tags: Tag[]
  saber: string; atividade: string; avisos: string | null; exercicios: string | null
  quiz: Questao[] | null
}
export interface Unidade { id: string; trilhaId: string; ordem: number; titulo: string; resumo: string | null; blocos: Bloco[] }
export interface Trilha {
  id: string; titulo: string; frente: Frente; prazo: Dia | null; cor: string
  arquivada: boolean; criadaEm: string; unidades: Unidade[]
}
export interface Conclusao { blocoId: string; concluidoEm: string } // ISO timestamp

/** Blocos da trilha achatados na ordem de estudo: (unidade.ordem, bloco.ordem). */
export function blocosEmOrdem(t: Trilha): Bloco[] {
  return [...t.unidades]
    .sort((a, b) => a.ordem - b.ordem)
    .flatMap((u) => [...u.blocos].sort((a, b) => a.ordem - b.ordem))
}
