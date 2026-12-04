import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Quiz from './Quiz'

const questoes = [
  { enunciado: 'Quem enfatiza a estrutura?', alternativas: ['Taylor', 'Fayol', 'Mayo', 'Ford'], correta: 1, explicacao: 'Fayol = estrutura.' },
  { enunciado: 'J = ?', alternativas: ['C·i·n', 'C+i', 'C/i', 'i·n'], correta: 0, explicacao: 'Juros simples.' },
]

describe('Quiz', () => {
  it('corrige, explica e mostra o resultado final', async () => {
    const user = userEvent.setup()
    const onFinalizar = vi.fn()
    render(<Quiz questoes={questoes} onFinalizar={onFinalizar} />)

    expect(screen.getByText('Quem enfatiza a estrutura?')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Taylor' }))
    expect(screen.getByRole('button', { name: 'Taylor' })).toHaveAttribute('data-estado', 'errada')
    expect(screen.getByRole('button', { name: 'Fayol' })).toHaveAttribute('data-estado', 'certa')
    expect(screen.getByText('Fayol = estrutura.')).toBeInTheDocument()
    // resposta travada
    await user.click(screen.getByRole('button', { name: 'Fayol' }))
    expect(screen.getByRole('button', { name: 'Taylor' })).toHaveAttribute('data-estado', 'errada')

    await user.click(screen.getByRole('button', { name: 'Próxima' }))
    await user.click(screen.getByRole('button', { name: 'C+i' }))
    await user.click(screen.getByRole('button', { name: 'Ver resultado' }))

    expect(screen.getByText('0 de 2 certas')).toBeInTheDocument()
    expect(onFinalizar).toHaveBeenCalledWith(0, 2)
    await user.click(screen.getByRole('button', { name: 'Refazer' }))
    expect(screen.getByText('Quem enfatiza a estrutura?')).toBeInTheDocument()
  })
})
