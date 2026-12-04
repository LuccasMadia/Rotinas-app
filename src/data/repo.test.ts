import { describe, expect, it, vi } from 'vitest'
vi.mock('./supabase', () => ({ supabase: {} }))
import { linhasParaTrilhas } from './repo'

describe('linhasParaTrilhas', () => {
  it('aninha unidades e blocos e converte para camelCase', () => {
    const quiz = [{ enunciado: 'Q', alternativas: ['a', 'b', 'c', 'd'], correta: 1, explicacao: 'E' }]
    const t = linhasParaTrilhas(
      [{ id: 't1', titulo: 'T', frente: 'faculdade', prazo: '2027-02-15', cor: '#fff', arquivada: false, criada_em: 'x' }],
      [
        { id: 'u2', trilha_id: 't1', ordem: 1, titulo: 'U2' },
        { id: 'u1', trilha_id: 't1', ordem: 0, titulo: 'U1' },
      ],
      [
        { id: 'b1', unidade_id: 'u1', trilha_id: 't1', ordem: 0, titulo: 'B', tipo: 'quiz', duracao_min: 10,
          tags: ['Praticar'], saber: '', atividade: '', avisos: null, exercicios: null, quiz },
      ],
    )
    expect(t).toHaveLength(1)
    expect(t[0]).toMatchObject({ id: 't1', prazo: '2027-02-15', criadaEm: 'x' })
    expect(t[0].unidades.map((u) => u.id)).toEqual(['u1', 'u2'])
    expect(t[0].unidades[0].blocos[0]).toMatchObject({ id: 'b1', unidadeId: 'u1', trilhaId: 't1', duracaoMin: 10, quiz })
    expect(t[0].unidades[1].blocos).toEqual([])
  })
})

import { erroPermanente } from './repo'
describe('erroPermanente', () => {
  it('erro do banco (SQLSTATE/PostgREST) é permanente; falha de rede não', () => {
    expect(erroPermanente({ message: 'violates foreign key', code: '23503' })).toBe(true)
    expect(erroPermanente({ message: 'x', code: 'PGRST116' })).toBe(true)
    expect(erroPermanente({ message: 'TypeError: Failed to fetch', code: '' })).toBe(false)
    expect(erroPermanente({ message: 'Failed to fetch' })).toBe(false)
  })
})

describe('erros de autenticação não descartam ações', () => {
  it('JWT expirado/inválido é tentado de novo', () => {
    expect(erroPermanente({ message: 'JWT expired', code: 'PGRST301' })).toBe(false)
    expect(erroPermanente({ message: 'JWT invalid', code: 'PGRST302' })).toBe(false)
    expect(erroPermanente({ message: 'new row violates row-level security policy', code: '42501' })).toBe(false)
  })
})
