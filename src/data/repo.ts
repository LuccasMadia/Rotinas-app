import type { ImportV1 } from '../domain/importacao'
import type { Bloco, Conclusao, Frente, Questao, Tag, TipoBloco, Trilha } from '../domain/types'
import type { Acao } from './filaOffline'
import type { Dados } from './pendentes'
import { supabase } from './supabase'

interface LinhaTrilha { id: string; titulo: string; frente: string; prazo: string | null; cor: string; arquivada: boolean; criada_em: string }
interface LinhaUnidade { id: string; trilha_id: string; ordem: number; titulo: string; resumo?: string | null }
interface LinhaBloco {
  id: string; unidade_id: string; trilha_id: string; ordem: number; titulo: string; tipo: string
  tags: string[]; saber: string; atividade: string; avisos: string | null; exercicios: string | null; quiz: Questao[] | null
}

export function linhasParaTrilhas(trilhas: LinhaTrilha[], unidades: LinhaUnidade[], blocos: LinhaBloco[]): Trilha[] {
  const blocosPorUnidade = new Map<string, Bloco[]>()
  for (const b of blocos) {
    const lista = blocosPorUnidade.get(b.unidade_id) ?? []
    lista.push({
      id: b.id, trilhaId: b.trilha_id, unidadeId: b.unidade_id, ordem: b.ordem, titulo: b.titulo,
      tipo: b.tipo as TipoBloco, tags: (b.tags ?? []) as Tag[],
      saber: b.saber ?? '', atividade: b.atividade ?? '', avisos: b.avisos, exercicios: b.exercicios, quiz: b.quiz,
    })
    blocosPorUnidade.set(b.unidade_id, lista)
  }
  return trilhas.map((t) => ({
    id: t.id, titulo: t.titulo, frente: t.frente as Frente, prazo: t.prazo, cor: t.cor, arquivada: t.arquivada,
    criadaEm: t.criada_em,
    unidades: unidades
      .filter((u) => u.trilha_id === t.id)
      .sort((a, b) => a.ordem - b.ordem)
      .map((u) => ({
        id: u.id, trilhaId: u.trilha_id, ordem: u.ordem, titulo: u.titulo, resumo: u.resumo ?? null,
        blocos: (blocosPorUnidade.get(u.id) ?? []).sort((a, b) => a.ordem - b.ordem),
      })),
  }))
}

function ok<T>(r: { data: T | null; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message)
  return r.data as T
}

/** Erro devolvido pelo banco (não adianta tentar de novo) × falha de rede (tentar depois). */
export function erroPermanente(e: { message: string; code?: string }): boolean {
  if (!e.code) return false
  // problemas de autenticação (JWT expirado/inválido, RLS sem usuário): tentar de novo depois do login renovar
  if (['PGRST301', 'PGRST302', '42501'].includes(e.code)) return false
  return /^[0-9A-Z]{5}$/.test(e.code) || e.code.startsWith('PGRST')
}

/** Só vale enviar a fila com uma sessão válida; sem ela o Supabase usaria a chave anônima. */
export async function sessaoValida(): Promise<boolean> {
  try {
    const { data, error } = await supabase.auth.getSession()
    const s = data.session
    return !error && !!s && (s.expires_at ?? 0) * 1000 > Date.now()
  } catch {
    return false
  }
}

/** Update que não afetou nenhuma linha não foi aplicado: falha para tentar de novo. */
function okAtualizou(r: { data: unknown[] | null; error: { message: string; code?: string } | null }): void {
  okAcao(r)
  if (!r.error && (!r.data || r.data.length === 0)) throw new Error('Nenhuma linha atualizada')
}

/** Para ações da fila: erro permanente é descartado (com aviso no console) para não travar a fila. */
function okAcao(r: { error: { message: string; code?: string } | null }): void {
  if (!r.error) return
  if (erroPermanente(r.error)) {
    console.warn('Ação descartada pelo servidor:', r.error.message)
    return
  }
  throw new Error(r.error.message)
}

export async function carregarTudo(): Promise<Dados> {
  const [t, u, b, c] = await Promise.all([
    supabase.from('trilhas').select('*').order('criada_em'),
    supabase.from('unidades').select('*'),
    supabase.from('blocos').select('*'),
    supabase.from('conclusoes').select('bloco_id, concluido_em'),
  ])
  const conclusoes: Conclusao[] = ok<{ bloco_id: string; concluido_em: string }[]>(c).map((x) => ({
    blocoId: x.bloco_id, concluidoEm: x.concluido_em,
  }))
  return { trilhas: linhasParaTrilhas(ok(t), ok(u), ok(b)), conclusoes }
}

export async function importarTrilha(d: ImportV1): Promise<string> {
  return ok<string>(await supabase.rpc('importar_trilha', { dados: d }))
}

export async function executarAcao(a: Acao): Promise<void> {
  switch (a.tipo) {
    case 'concluir':
      okAcao(await supabase.from('conclusoes').upsert({ bloco_id: a.blocoId, concluido_em: a.concluidoEm }))
      return
    case 'desfazer':
      okAcao(await supabase.from('conclusoes').delete().eq('bloco_id', a.blocoId))
      return
    case 'tentativa':
      okAcao(await supabase.from('tentativas_quiz').insert({ bloco_id: a.blocoId, acertos: a.acertos, total: a.total, feito_em: a.feitoEm }))
      return
    case 'prazo':
      okAtualizou(await supabase.from('trilhas').update({ prazo: a.prazo }).eq('id', a.trilhaId).select('id'))
      return
    case 'arquivar':
      okAtualizou(await supabase.from('trilhas').update({ arquivada: a.arquivada }).eq('id', a.trilhaId).select('id'))
      return
  }
}
