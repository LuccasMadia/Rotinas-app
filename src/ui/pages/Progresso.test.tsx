import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { trilhaFake } from '../../test/fabrica'

const estado = vi.hoisted(() => ({ trilhas: [] as unknown[], conclusoes: [] as unknown[] }))
vi.mock('../../data/hooks', () => ({ useDados: () => ({ ...estado, carregando: false, erro: false }) }))
vi.mock('../../domain/datas', async (orig) => ({ ...(await orig<object>()), hojeSP: () => '2026-12-04' }))

import Progresso from './Progresso'

describe('Progresso', () => {
  it('heatmap rotula o dia com a quantidade de blocos', () => {
    estado.trilhas = [trilhaFake({ id: 'a', unidades: [[30, 30, 30]] })]
    estado.conclusoes = [
      { blocoId: 'a-u0-b0', concluidoEm: '2026-12-04T12:00:00Z' },
      { blocoId: 'a-u0-b1', concluidoEm: '2026-12-05T02:30:00Z' },
      { blocoId: 'a-u0-b2', concluidoEm: '2026-12-01T12:00:00Z' },
    ]
    render(<MemoryRouter><Progresso /></MemoryRouter>)
    expect(screen.getByLabelText('04/12: 2 blocos')).toBeInTheDocument()
    expect(screen.getByLabelText('01/12: 1 bloco')).toBeInTheDocument()
    expect(screen.getByLabelText('03/12: 0 blocos')).toBeInTheDocument()
  })
})
