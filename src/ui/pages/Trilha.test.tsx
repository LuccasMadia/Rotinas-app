import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Acao } from '../../data/filaOffline'
import type { Conclusao } from '../../domain/types'
import { trilhaFake } from '../../test/fabrica'

const trilha = vi.hoisted(() => ({ atual: null as unknown }))
const banco = vi.hoisted(() => ({ conclusoes: [] as Conclusao[], avisar: new Set<() => void>() }))
vi.mock('../../data/hooks', async () => {
  const { useSyncExternalStore } = await import('react')
  const assinar = (f: () => void) => { banco.avisar.add(f); return () => { banco.avisar.delete(f) } }
  const despachar = (a: Acao) => {
    if (a.tipo === 'concluir') banco.conclusoes = [...banco.conclusoes, { blocoId: a.blocoId, concluidoEm: a.concluidoEm }]
    if (a.tipo === 'desfazer') banco.conclusoes = banco.conclusoes.filter((c) => c.blocoId !== a.blocoId)
    banco.avisar.forEach((f) => f())
  }
  return {
    useDados: () => ({
      trilhas: [trilha.atual], carregando: false, erro: false,
      conclusoes: useSyncExternalStore(assinar, () => banco.conclusoes),
    }),
    useAcao: () => despachar,
  }
})

import { COMEMORACAO_MS, RECOLHER_MS } from '../movimento'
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

beforeEach(() => { banco.conclusoes = [] })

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

describe('Trilha: ao concluir um bloco', () => {
  beforeEach(() => { vi.useFakeTimers() })
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals() })

  const concluir = () => fireEvent.click(screen.getByRole('button', { name: 'Marcar como concluído' }))
  const passar = (ms: number) => act(() => { vi.advanceTimersByTime(ms) })
  const abertos = () => [1, 2, 3].filter((n) => bloco(n).getAttribute('aria-expanded') === 'true')

  it('comemora com o bloco ainda aberto e depois abre o próximo', () => {
    renderizar()
    concluir()
    expect(screen.getByRole('status')).toHaveTextContent('Bloco concluído!')
    expect(abertos()).toEqual([1])
    passar(3000)
    expect(abertos()).toEqual([2])
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('fecha o concluído antes de abrir o próximo', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    renderizar()
    concluir()
    passar(COMEMORACAO_MS)
    expect(abertos()).toEqual([])
    passar(RECOLHER_MS)
    expect(abertos()).toEqual([2])
  })

  it('fora de ordem, segue para o próximo pendente depois dele', () => {
    renderizar()
    fireEvent.click(bloco(2))
    concluir()
    passar(3000)
    expect(abertos()).toEqual([3])
  })

  it('no último bloco, volta para o que ficou pendente', () => {
    renderizar()
    fireEvent.click(bloco(3))
    concluir()
    passar(3000)
    expect(abertos()).toEqual([1])
  })

  it('quando não sobra nenhum, só fecha', () => {
    renderizar()
    for (let i = 0; i < 3; i++) { concluir(); passar(3000) }
    expect(abertos()).toEqual([])
    expect(screen.getByText('Trilha concluída! 🎉')).toBeInTheDocument()
  })

  it('desfazer durante a comemoração mantém o bloco aberto', () => {
    renderizar()
    concluir()
    expect(screen.getByRole('status')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Desfazer' }))
    passar(3000)
    expect(abertos()).toEqual([1])
  })

  it('abrir outro bloco durante a comemoração respeita a escolha', () => {
    renderizar()
    concluir()
    expect(screen.getByRole('status')).toBeInTheDocument()
    fireEvent.click(bloco(3))
    passar(3000)
    expect(abertos()).toEqual([3])
  })
})
