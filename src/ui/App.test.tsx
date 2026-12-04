import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from './App'

describe('App', () => {
  it('renderiza a página de Progresso na rota /progresso', () => {
    render(<MemoryRouter initialEntries={['/progresso']}><AppRoutes /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: 'Progresso' })).toBeInTheDocument()
  })
})
