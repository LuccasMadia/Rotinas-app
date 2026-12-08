import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { trilhaFake } from '../../test/fabrica'
import type { Conclusao, Trilha } from '../../domain/types'

const estado = vi.hoisted(() => ({ trilhas: [] as Trilha[], conclusoes: [] as Conclusao[] }))
vi.mock('../../data/hooks', () => ({ useDados: () => ({ ...estado, carregando: false, erro: false }) }))
vi.mock('../../domain/datas', async (orig) => ({ ...(await orig<object>()), hojeSP: () => '2027-02-03' }))

import Inicio from './Inicio'

const em = (blocoId: string, dia: string): Conclusao => ({ blocoId, concluidoEm: `${dia}T15:00:00Z` })
const renderizar = () => render(<MemoryRouter><Inicio /></MemoryRouter>)

describe('Início', () => {
  beforeEach(() => { estado.trilhas = []; estado.conclusoes = []; localStorage.clear() })

  it('sem trilhas convida a importar', () => {
    renderizar()
    expect(screen.getByText('Importe sua primeira matéria')).toBeInTheDocument()
  })
  it('tudo concluído', () => {
    estado.trilhas = [trilhaFake({ id: 'a', unidades: [[30]] })]
    estado.conclusoes = [em('a-u0-b0', '2027-02-03')]
    renderizar()
    expect(screen.getByText('Tudo em dia! Nenhum bloco pendente.')).toBeInTheDocument()
  })
  it('banner de retomada depois de 3 dias', () => {
    estado.trilhas = [trilhaFake({ id: 'a', unidades: [[30, 40, 15]] })]
    estado.conclusoes = [em('a-u0-b0', '2027-01-31')]
    renderizar()
    expect(screen.getByText('Faz 3 dias sem estudar — retome a trilha daqui:')).toBeInTheDocument()
  })
  it('sem seletor de tempo: mostra os próximos blocos da trilha', () => {
    estado.trilhas = [trilhaFake({ id: 'a', titulo: 'Gestão', unidades: [[1, 1, 1, 1]] })]
    renderizar()
    expect(screen.queryByText('Quanto tempo você tem?')).not.toBeInTheDocument()
    expect(screen.getAllByTestId('sugestao')).toHaveLength(3)
    expect(screen.queryByText(/d+ min/)).not.toBeInTheDocument()
  })
  it('mostra prazos próximos com ritmo', () => {
    estado.trilhas = [trilhaFake({ id: 'a', titulo: 'Gestão de Pessoas', prazo: '2027-02-15', unidades: [Array(18).fill(40)] })]
    renderizar()
    const prazo = screen.getByRole('link', { name: /Gestão de Pessoas: prova em 12 dias/ })
    expect(prazo).toHaveTextContent('≈ 1,5 bloco/dia')
    expect(prazo.querySelector('[data-status]')).toHaveAttribute('data-status', 'amarelo')
  })
})
