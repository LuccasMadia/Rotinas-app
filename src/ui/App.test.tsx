import type { ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from './App'

const Livre = ({ children }: { children: ReactNode }) => <>{children}</>

describe('App', () => {
  it('renderiza a página de Progresso na rota /progresso', () => {
    render(<MemoryRouter initialEntries={['/progresso']}><AppRoutes Guard={Livre} /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: 'Progresso' })).toBeInTheDocument()
  })
})
