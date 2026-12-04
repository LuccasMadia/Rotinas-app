import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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
    expect(screen.getByText('Faz 3 dias — que tal um bloco curto pra voltar?')).toBeInTheDocument()
  })
  it('seletor de tempo muda a quantidade de blocos sugeridos', async () => {
    estado.trilhas = [trilhaFake({ id: 'a', titulo: 'Gestão', unidades: [[40, 40, 40]] })]
    renderizar()
    expect(screen.getAllByTestId('sugestao')).toHaveLength(1) // padrão 60 min
    await userEvent.click(screen.getByRole('button', { name: '90+ min' }))
    expect(screen.getAllByTestId('sugestao')).toHaveLength(2)
  })
  it('mostra prazos próximos com ritmo', () => {
    estado.trilhas = [trilhaFake({ id: 'a', titulo: 'Gestão de Pessoas', prazo: '2027-02-15', unidades: [Array(18).fill(40)] })]
    renderizar()
    expect(screen.getByText(/Gestão de Pessoas · 12 dias · ≈ 1,5 bloco\/dia/)).toBeInTheDocument()
  })
})
