import type { ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
vi.mock('../data/hooks', () => ({ useDados: () => ({ trilhas: [], conclusoes: [], carregando: false, erro: false }) }))
vi.mock('../data/demo', () => ({ modoDemo: true, local: { restaurar: vi.fn() } }))
import { AppRoutes } from './App'

const Livre = ({ children }: { children: ReactNode }) => <>{children}</>

function rota(caminho: string, guard?: typeof Livre) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[caminho]}><AppRoutes Guard={guard} /></MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('App', () => {
  it('renderiza a página de Progresso na rota /progresso', () => {
    rota('/progresso', Livre)
    expect(screen.getByRole('heading', { name: 'Progresso' })).toBeInTheDocument()
  })

  it('no modo demonstração entra sem login e mostra o aviso', () => {
    rota('/login')
    expect(screen.queryByRole('button', { name: /enviar código/i })).not.toBeInTheDocument()
    expect(screen.getByText('Modo demonstração')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Restaurar exemplo' })).toBeInTheDocument()
  })
})
