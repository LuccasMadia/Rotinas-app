import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { trilhaFake } from '../../test/fabrica'
import { blocosEmOrdem } from '../../domain/types'

const despachar = vi.hoisted(() => vi.fn())
vi.mock('../../data/hooks', () => ({ useAcao: () => despachar }))

import BlocoCard from './BlocoCard'

const t = trilhaFake({ id: 't', unidades: [[40]] })
const bloco = { ...blocosEmOrdem(t)[0], saber: 'Taylor **1911**', atividade: 'Desenhe', tags: ['Ler' as const] }

describe('BlocoCard', () => {
  it('bloco do portal aparece como lembrete, com checklist do que fazer no portal', () => {
    const portal = { ...bloco, tipo: 'portal' as const, saber: 'Conta para a aprovação.', atividade: '- Responder aos exercícios' }
    render(<BlocoCard bloco={portal} trilha={t} concluidoEm={null} aberto onToggle={() => {}} />)
    expect(screen.getByText('Portal da faculdade')).toBeInTheDocument()
    expect(screen.getByText('Por que importa')).toBeInTheDocument()
    expect(screen.getByText('O que fazer no portal')).toBeInTheDocument()
    expect(screen.queryByText('Sugestão para o iPad')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Feito no portal' })).toBeInTheDocument()
  })
  it('mostra só as seções que existem', () => {
    render(<BlocoCard bloco={bloco} trilha={t} concluidoEm={null} aberto onToggle={() => {}} />)
    expect(screen.getByText('O que você precisa saber')).toBeInTheDocument()
    expect(screen.getByText('Sugestão para o iPad')).toBeInTheDocument()
    expect(screen.queryByText('Avisos')).not.toBeInTheDocument()
    expect(screen.queryByText('Exercícios')).not.toBeInTheDocument()
  })
  it('marca como concluído', async () => {
    render(<BlocoCard bloco={bloco} trilha={t} concluidoEm={null} aberto onToggle={() => {}} />)
    await userEvent.click(screen.getByRole('button', { name: 'Marcar como concluído' }))
    expect(despachar).toHaveBeenCalledWith(expect.objectContaining({ tipo: 'concluir', blocoId: bloco.id }))
  })
  it('mostra a data de conclusão no fuso de SP e permite desfazer', async () => {
    render(<BlocoCard bloco={bloco} trilha={t} concluidoEm="2026-12-05T02:30:00Z" aberto onToggle={() => {}} />)
    expect(screen.getByText('Concluído em 04/12')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Desfazer' }))
    expect(despachar).toHaveBeenCalledWith({ tipo: 'desfazer', blocoId: bloco.id })
  })
})
