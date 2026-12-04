import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const auth = vi.hoisted(() => ({
  signInWithOtp: vi.fn(),
  verifyOtp: vi.fn(),
}))
vi.mock('../../data/supabase', () => ({ supabase: { auth }, supabaseConfigurado: true }))

import Login from './Login'

describe('Login por código', () => {
  beforeEach(() => {
    auth.signInWithOtp.mockReset().mockResolvedValue({ error: null })
    auth.verifyOtp.mockReset()
  })

  async function pedirCodigo() {
    const user = userEvent.setup()
    render(<MemoryRouter><Login /></MemoryRouter>)
    await user.type(screen.getByLabelText('E-mail'), 'eu@exemplo.com')
    await user.click(screen.getByRole('button', { name: 'Enviar código' }))
    return user
  }

  it('envia o código para o e-mail e verifica o código digitado', async () => {
    auth.verifyOtp.mockResolvedValue({ error: null })
    const user = await pedirCodigo()
    expect(auth.signInWithOtp).toHaveBeenCalledWith({ email: 'eu@exemplo.com', options: { shouldCreateUser: true } })
    await user.type(await screen.findByLabelText('Código'), '123456')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(auth.verifyOtp).toHaveBeenCalledWith({ email: 'eu@exemplo.com', token: '123456', type: 'email' })
  })

  it('mostra erro quando o código é inválido', async () => {
    auth.verifyOtp.mockResolvedValue({ error: { message: 'Token has expired or is invalid' } })
    const user = await pedirCodigo()
    await user.type(await screen.findByLabelText('Código'), '000000')
    await user.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByText('Código inválido ou expirado.')).toBeInTheDocument()
  })
})
