import exemplo from '../../examples/trilha-exemplo.json'
import { hojeSP, somarDias } from '../domain/datas'
import type { ImportV1 } from '../domain/importacao'
import { garantirPortal } from '../domain/portal'
import { blocosEmOrdem, type Bloco, type Dia, type Trilha } from '../domain/types'
import type { Acao } from './filaOffline'
import { aplicarPendentes, type Dados } from './pendentes'
import { supabaseConfigurado } from './supabase'

/** Sem Supabase configurado (ou com VITE_MODO_DEMO=1), o app roda só no navegador, sem login. */
export const modoDemo = !supabaseConfigurado || import.meta.env.VITE_MODO_DEMO === '1'

const PALETA = ['#c4502f', '#2f7fc0', '#5b8a63', '#8a3f86', '#c08a1a', '#a0642d']
const CHAVE = 'estudos-demo-v4'

export function importParaTrilha(d: ImportV1, id: string, cor: string, agora: string): Trilha {
  return {
    id, titulo: d.trilha.titulo, frente: d.trilha.frente, prazo: d.trilha.prazo ?? null, cor, arquivada: false, criadaEm: agora,
    unidades: d.trilha.unidades.map((u, ui) => ({
      id: `${id}-u${ui}`, trilhaId: id, ordem: ui, titulo: u.titulo, resumo: u.resumo ?? null,
      blocos: u.blocos.map((b, bi): Bloco => ({
        id: `${id}-u${ui}-b${bi}`, trilhaId: id, unidadeId: `${id}-u${ui}`, ordem: bi, titulo: b.titulo, tipo: b.tipo,
        tags: b.tags, saber: b.saber ?? '', atividade: b.atividade ?? '',
        avisos: b.avisos ?? null, exercicios: b.exercicios ?? null, quiz: b.quiz ?? null,
      })),
    })),
  }
}

const ingles: ImportV1 = {
  versao: 1,
  trilha: {
    titulo: 'Inglês para Programadores (exemplo)', frente: 'ingles',
    unidades: [{
      titulo: 'Módulo 1 — Lendo documentação',
      blocos: [
        { titulo: 'Vocabulário de erros e logs', tipo: 'conteudo', tags: ['Ler', 'iPad'],
          saber: '- **warning** × **error** × **fatal**\n- **deprecated**: ainda funciona, mas vai sair\n- **throw / catch**: lançar e tratar exceções',
          atividade: 'Monte um **vocabulário ilustrado** com 10 palavras de mensagens de erro que você já viu.' },
        { titulo: 'Lendo um README', tipo: 'conteudo', tags: ['Ler', 'Praticar'],
          saber: '- Seções comuns: **Getting started**, **Usage**, **Contributing**\n- Verbos no imperativo: *install*, *run*, *set*',
          atividade: 'Escolha um README no GitHub e traduza só a seção **Getting started**, em voz alta.' },
        { titulo: 'Quiz — Módulo 1', tipo: 'quiz', tags: ['Praticar'],
          quiz: [
            { enunciado: 'O que significa uma função **deprecated**?', alternativas: ['Não existe mais', 'Funciona, mas será removida', 'Está com bug', 'É experimental'], correta: 1, explicacao: 'Deprecated = ainda funciona, mas não deve ser usada em código novo.' },
            { enunciado: 'Em "Run `npm install` to set up", *set up* significa:', alternativas: ['desligar', 'configurar/preparar', 'apagar', 'publicar'], correta: 1, explicacao: '*Set up* é preparar ou configurar o ambiente.' },
          ] },
      ],
    }],
  },
}

/** Trilhas de exemplo com um histórico que termina há 3 dias, para mostrar o aviso de retomada. */
export function dadosIniciais(hoje: Dia): Dados {
  const base = garantirPortal(exemplo as ImportV1).dados
  const fac = importParaTrilha({ ...base, trilha: { ...base.trilha, prazo: somarDias(hoje, 25) } }, 'demo-fac', PALETA[0], `${somarDias(hoje, -14)}T12:00:00Z`)
  const ing = importParaTrilha(ingles, 'demo-ing', PALETA[1], `${somarDias(hoje, -14)}T12:00:00Z`)
  // 20h em São Paulo = 23h UTC
  const em = (n: number) => `${somarDias(hoje, n)}T23:00:00Z`
  const feitos: [Bloco, string][] = [
    ...blocosEmOrdem(fac).slice(0, 5).map((b, i): [Bloco, string] => [b, em([-12, -11, -9, -8, -5][i])]),
    [blocosEmOrdem(ing)[0], em(-3)],
  ]
  return { trilhas: [fac, ing], conclusoes: feitos.map(([b, quando]) => ({ blocoId: b.id, concluidoEm: quando })) }
}

export interface BackendLocal {
  carregar(): Promise<Dados>
  importar(d: ImportV1): Promise<string>
  executar(a: Acao): Promise<void>
  restaurar(): void
}

export function criarBackendLocal(armazenamento: Storage, hoje: () => Dia): BackendLocal {
  const ler = (): Dados => {
    const bruto = armazenamento.getItem(CHAVE)
    if (bruto) {
      try { return JSON.parse(bruto) as Dados } catch { /* corrompido: recomeça */ }
    }
    const d = dadosIniciais(hoje())
    salvar(d)
    return d
  }
  const salvar = (d: Dados) => armazenamento.setItem(CHAVE, JSON.stringify(d))
  return {
    carregar: async () => ler(),
    importar: async (imp) => {
      const d = ler()
      const id = `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
      const t = importParaTrilha(imp, id, PALETA[d.trilhas.length % PALETA.length], new Date().toISOString())
      salvar({ ...d, trilhas: [...d.trilhas, t] })
      return id
    },
    executar: async (a) => salvar(aplicarPendentes(ler(), [a])),
    restaurar: () => salvar(dadosIniciais(hoje())),
  }
}

/** No modo demonstração tudo fica no localStorage deste navegador. */
export const local: BackendLocal | null = modoDemo ? criarBackendLocal(localStorage, hojeSP) : null
