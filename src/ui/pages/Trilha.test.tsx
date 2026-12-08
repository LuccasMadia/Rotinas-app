import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { trilhaFake } from '../../test/fabrica'

const trilha = vi.hoisted(() => ({ atual: null as unknown }))
vi.mock('../../data/hooks', () => ({
  useDados: () => ({ trilhas: [trilha.atual], conclusoes: [], carregando: false, erro: false }),
  useAcao: () => vi.fn(),
}))

import Trilha from './Trilha'

function renderizar() {
  const t = trilhaFake({ id: 't', unidades: [[1, 1, 1]] })
  t.unidades[0].resumo = 'Resumo **completo**'
  trilha.atual = t
  render(
    <MemoryRouter initialEntries={['/trilhas/t']}>
      <Routes><Route path="/trilhas/:id" element={<Trilha />} /></Routes>
    </MemoryRouter>,
  )
}

const bloco = (n: number) => screen.getByRole('button', { name: new RegExp(`^Bloco ${n}`) })
const resumo = () => screen.getByRole('button', { name: /Resumo da unidade/ })

describe('Trilha', () => {
  it('tem link para baixar a matéria em PDF', () => {
    renderizar()
    expect(screen.getByRole('link', { name: /Baixar PDF/ })).toHaveAttribute('href', expect.stringMatching(/\/pdf$/))
  })
  it('abre só uma parte por vez: abrir uma fecha a outra', async () => {
    const user = userEvent.setup()
    renderizar()
    expect(bloco(1)).toHaveAttribute('aria-expanded', 'true') // o próximo bloco já vem aberto

    await user.click(bloco(2))
    expect(bloco(2)).toHaveAttribute('aria-expanded', 'true')
    expect(bloco(1)).toHaveAttribute('aria-expanded', 'false')

    await user.click(resumo())
    expect(resumo()).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('completo')).toBeInTheDocument()
    expect(bloco(2)).toHaveAttribute('aria-expanded', 'false')

    await user.click(bloco(3))
    expect(resumo()).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText('completo')).not.toBeInTheDocument()
  })

  it('clicar na parte aberta fecha ela', async () => {
    const user = userEvent.setup()
    renderizar()
    await user.click(bloco(1))
    expect(bloco(1)).toHaveAttribute('aria-expanded', 'false')
  })
})
