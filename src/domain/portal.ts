import type { BlocoImport, ImportV1 } from './importacao'

/** Checklist padrão do portal da faculdade: aulas e exercícios da unidade contam para a aprovação. */
export const CHECKLIST_PORTAL = [
  '- 🎬 Assistir a todas as aulas da unidade no portal',
  '- ✍️ Responder aos exercícios da unidade no portal',
  '- ✅ Conferir se a unidade ficou marcada como concluída no portal',
].join('\n')

export function blocoPortal(unidade: string): BlocoImport {
  return {
    titulo: `Portal: aulas e exercícios da ${unidade}`,
    tipo: 'portal',
    tags: ['Praticar'],
    saber: 'Os exercícios e o fluxo de aulas do portal contam para a aprovação na matéria. Não deixe acumular.',
    atividade: CHECKLIST_PORTAL,
  }
}

/**
 * Na faculdade, cada unidade com conteúdo termina com um lembrete do portal. Se o JSON já trouxer
 * um bloco `portal` na unidade, nada é acrescentado. A "Reta final" (sem blocos de conteúdo) fica como está.
 */
export function garantirPortal(d: ImportV1): { dados: ImportV1; adicionados: number } {
  if (d.trilha.frente !== 'faculdade') return { dados: d, adicionados: 0 }
  let adicionados = 0
  const unidades = d.trilha.unidades.map((u) => {
    const temConteudo = u.blocos.some((b) => b.tipo === 'conteudo')
    const temPortal = u.blocos.some((b) => b.tipo === 'portal')
    if (!temConteudo || temPortal) return u
    adicionados++
    return { ...u, blocos: [...u.blocos, blocoPortal(u.titulo)] }
  })
  return { dados: { ...d, trilha: { ...d.trilha, unidades } }, adicionados }
}
