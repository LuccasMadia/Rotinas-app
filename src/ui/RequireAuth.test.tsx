import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthRetryableFetchError } from '@supabase/supabase-js'

const auth = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  ouvinte: null as null | ((e: string, s: unknown) => void),
}))
vi.mock('../data/supabase', () => ({ supabase: { auth } }))

import RequireAuth from './RequireAuth'

const montar = () => render(
  <MemoryRouter>
    <Routes>
      <Route path="/" element={<RequireAuth><p>Conteúdo</p></RequireAuth>} />
      <Route path="/login" element={<p>Tela de login</p>} />
    </Routes>
  </MemoryRouter>,
)

describe('RequireAuth', () => {
  beforeEach(() => {
    auth.onAuthStateChange.mockReset().mockImplementation((cb) => {
      auth.ouvinte = cb
      return { data: { subscription: { unsubscribe: () => {} } } }
    })
  })
  it('offline com token expirado (erro de rede no refresh) mantém o usuário no app', async () => {
    auth.getSession.mockResolvedValue({ data: { session: null }, error: new AuthRetryableFetchError('Failed to fetch', 0) })
    montar()
    auth.ouvinte?.('INITIAL_SESSION', null)
    expect(await screen.findByText('Conteúdo')).toBeInTheDocument()
  })
  it('sem sessão e sem erro de rede vai para o login', async () => {
    auth.getSession.mockResolvedValue({ data: { session: null }, error: null })
    montar()
    expect(await screen.findByText('Tela de login')).toBeInTheDocument()
  })
  it('SIGNED_OUT manda para o login', async () => {
    auth.getSession.mockResolvedValue({ data: { session: { user: {} } }, error: null })
    montar()
    await screen.findByText('Conteúdo')
    auth.ouvinte?.('SIGNED_OUT', null)
    expect(await screen.findByText('Tela de login')).toBeInTheDocument()
  })
})
