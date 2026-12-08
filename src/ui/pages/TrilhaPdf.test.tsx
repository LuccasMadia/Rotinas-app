import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { questaoFake, trilhaFake } from '../../test/fabrica'
import type { Trilha } from '../../domain/types'

const estado = vi.hoisted(() => ({ trilha: null as unknown as Trilha }))
vi.mock('../../data/hooks', () => ({
  useDados: () => ({ trilhas: [estado.trilha], conclusoes: [], carregando: false, erro: false }),
}))

import TrilhaPdf from './TrilhaPdf'

function montar() {
  const t = trilhaFake({ id: 't', titulo: 'Gestão de Pessoas', prazo: '2027-02-15', unidades: [[1, 1, 1], [1]] })
  const [u1, u2] = t.unidades
  u1.titulo = 'Unidade 1 — Pessoas'
  u1.resumo = 'Resumo **completo** da unidade 1'
  u1.blocos[0] = { ...u1.blocos[0], titulo: 'Teorias', saber: 'Saber da teoria', atividade: 'Desenhe uma pirâmide', avisos: 'Faltou a página 3' }
  u1.blocos[1] = { ...u1.blocos[1], titulo: 'Quiz U1', tipo: 'quiz', saber: '', atividade: '', quiz: [questaoFake(1), questaoFake(2)] }
  u1.blocos[2] = { ...u1.blocos[2], titulo: 'Portal U1', tipo: 'portal', saber: 'Conta para a aprovação', atividade: '- Responder aos exercícios' }
  u2.blocos[0] = { ...u2.blocos[0], titulo: 'Simulado', tipo: 'simulado', saber: 'Tudo', atividade: 'Anote' }
  estado.trilha = t
  render(
    <MemoryRouter initialEntries={['/trilhas/t/pdf']}>
      <Routes><Route path="/trilhas/:id/pdf" element={<TrilhaPdf />} /></Routes>
    </MemoryRouter>,
  )
}

describe('TrilhaPdf', () => {
  it('capa com matéria e data da prova; nome do arquivo = nome da matéria', () => {
    montar()
    expect(screen.getByRole('heading', { level: 1, name: 'Gestão de Pessoas' })).toBeInTheDocument()
    expect(screen.getByText(/Prova em 15\/02\/2027/)).toBeInTheDocument()
    expect(document.title).toBe('Gestão de Pessoas')
  })
  it('traz resumo, seções de cada bloco e o checklist do portal', () => {
    montar()
    expect(screen.getByText('completo')).toBeInTheDocument()
    expect(screen.getByText('Saber da teoria')).toBeInTheDocument()
    expect(screen.getByText('Desenhe uma pirâmide')).toBeInTheDocument()
    expect(screen.getByText('Faltou a página 3')).toBeInTheDocument()
    expect(screen.getAllByText('Sugestão para o iPad').length).toBeGreaterThan(0)
    expect(screen.getByText('O que fazer no portal')).toBeInTheDocument()
  })
  it('questões com letras no corpo e respostas só no gabarito do fim', () => {
    montar()
    const quiz = screen.getByTestId('questoes-Quiz U1')
    expect(within(quiz).getByText('Q1')).toBeInTheDocument()
    expect(within(quiz).getByText('Q1-a')).toBeInTheDocument()
    expect(within(quiz).queryByText('E1')).not.toBeInTheDocument() // explicação não aparece junto
    const gabarito = screen.getByTestId('gabarito')
    // questaoFake(n) tem correta = n % 4: Q1 → B, Q2 → C
    expect(within(gabarito).getByText(/1\. B/)).toBeInTheDocument()
    expect(within(gabarito).getByText(/2\. C/)).toBeInTheDocument()
    expect(within(gabarito).getByText('E1')).toBeInTheDocument()
  })
  it('salvar como PDF abre a impressão do sistema', async () => {
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => {})
    montar()
    await userEvent.click(screen.getByRole('button', { name: /Salvar como PDF/ }))
    expect(imprimir).toHaveBeenCalled()
  })
})
