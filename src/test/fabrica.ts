import type { Bloco, Frente, Questao, Trilha } from '../domain/types'

let seq = 0
/** Trilha de teste: `unidades` é uma lista de unidades; cada número da lista vira um bloco (o valor não importa). */
export function trilhaFake(o: {
  id?: string; frente?: Frente; prazo?: string | null; unidades?: number[][]; arquivada?: boolean; titulo?: string
} = {}): Trilha {
  const id = o.id ?? `t${++seq}`
  return {
    id, titulo: o.titulo ?? id, frente: o.frente ?? 'faculdade', prazo: o.prazo ?? null, cor: '#6366f1',
    arquivada: o.arquivada ?? false, criadaEm: '2026-12-01T00:00:00Z',
    unidades: (o.unidades ?? [[40, 40, 40]]).map((durs, ui) => ({
      id: `${id}-u${ui}`, trilhaId: id, ordem: ui, titulo: `Unidade ${ui + 1}`, resumo: null,
      blocos: durs.map((_, bi): Bloco => ({
        id: `${id}-u${ui}-b${bi}`, trilhaId: id, unidadeId: `${id}-u${ui}`, ordem: bi, titulo: `Bloco ${bi + 1}`,
        tipo: 'conteudo', tags: [], saber: 's', atividade: 'a', avisos: null, exercicios: null, quiz: null,
      })),
    })),
  }
}

export const questaoFake = (n: number): Questao => ({
  enunciado: `Q${n}`, alternativas: [`Q${n}-a`, `Q${n}-b`, `Q${n}-c`, `Q${n}-d`], correta: n % 4, explicacao: `E${n}`,
})
