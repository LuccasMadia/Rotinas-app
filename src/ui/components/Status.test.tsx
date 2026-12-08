import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import AnelProgresso from './AnelProgresso'
import SeloPrazo from './SeloPrazo'

describe('AnelProgresso', () => {
  it.each([
    [3, 4, 'verde'], [5, 10, 'amarelo'], [1, 10, 'laranja'],
  ])('%i de %i fica %s', (feitos, total, status) => {
    render(<AnelProgresso feitos={feitos} total={total} />)
    const anel = screen.getByRole('img', { name: `${feitos} de ${total} blocos concluídos` })
    expect(anel).toHaveAttribute('data-status', status)
  })
})

describe('SeloPrazo', () => {
  it.each([
    [3, 'vermelho', '3 dias'], [10, 'amarelo', '10 dias'], [20, 'verde', '20 dias'], [1, 'vermelho', '1 dia'],
  ])('%i dias fica %s', (dias, status, texto) => {
    render(<SeloPrazo dias={dias} />)
    const selo = screen.getByText(texto)
    expect(selo.closest('[data-status]')).toHaveAttribute('data-status', status)
  })
  it('prazo passado aparece em vermelho com aviso', () => {
    render(<SeloPrazo dias={0} passou />)
    expect(screen.getByText('Prazo passou').closest('[data-status]')).toHaveAttribute('data-status', 'vermelho')
  })
  it('sem prazo não mostra nada', () => {
    const { container } = render(<SeloPrazo dias={null} />)
    expect(container).toBeEmptyDOMElement()
  })
})
