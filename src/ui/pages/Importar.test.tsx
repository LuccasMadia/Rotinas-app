import { readFileSync } from 'node:fs'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'

const importar = vi.hoisted(() => vi.fn())
vi.mock('../../data/hooks', () => ({ useImportar: () => importar }))

import Importar from './Importar'
import { garantirPortal } from '../../domain/portal'

const exemplo = readFileSync('examples/trilha-exemplo.json', 'utf8')
const colar = (texto: string) => fireEvent.change(screen.getByLabelText('Cole o JSON'), { target: { value: texto } })

describe('Importar', () => {
  it('mostra o erro de validação', () => {
    render(<MemoryRouter><Importar /></MemoryRouter>)
    colar('{oops')
    expect(screen.getByText('O texto não é um JSON válido.')).toBeInTheDocument()
  })
  it('mostra a pré-visualização e importa', async () => {
    importar.mockResolvedValue('nova-id')
    render(<MemoryRouter><Importar /></MemoryRouter>)
    colar(exemplo)
    expect(screen.getByText('3 unidades · 13 blocos')).toBeInTheDocument()
    expect(screen.getByText('+ 2 lembretes do portal da faculdade (aulas e exercícios de cada unidade)')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Importar' }))
    expect(importar).toHaveBeenCalledWith(garantirPortal(JSON.parse(exemplo)).dados)
  })
  it('copia o prompt padrão de cada etapa antes de enviar ao Claude', async () => {
    const user = userEvent.setup()
    const escrever = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
    render(<MemoryRouter><Importar /></MemoryRouter>)
    await user.click(screen.getByRole('button', { name: 'Copiar prompt: 1. Matéria da faculdade (PDFs)' }))
    expect(escrever).toHaveBeenLastCalledWith(expect.stringContaining('Leia TODOS os PDFs'))
    expect(screen.getByRole('button', { name: 'Copiar prompt: 1. Matéria da faculdade (PDFs)' })).toHaveTextContent('Copiado!')
    await user.click(screen.getByRole('button', { name: 'Copiar prompt: 2. Curso online (Kiwify e outras plataformas)' }))
    expect(escrever).toHaveBeenLastCalledWith(expect.stringContaining('guia aberta'))
  })
  it('na faculdade, escolhe a data da prova na importação', async () => {
    importar.mockResolvedValue('nova-id')
    const d = JSON.parse(exemplo)
    delete d.trilha.prazo
    render(<MemoryRouter><Importar /></MemoryRouter>)
    colar(JSON.stringify(d))
    const data = screen.getByLabelText('Data da prova (opcional)')
    expect(data).toHaveValue('')
    fireEvent.change(data, { target: { value: '2027-03-01' } })
    await userEvent.click(screen.getByRole('button', { name: 'Importar' }))
    expect(importar).toHaveBeenCalledWith(expect.objectContaining({ trilha: expect.objectContaining({ prazo: '2027-03-01' }) }))
  })
  it('sem data escolhida, importa sem prazo', async () => {
    importar.mockResolvedValue('nova-id')
    const d = JSON.parse(exemplo)
    delete d.trilha.prazo
    render(<MemoryRouter><Importar /></MemoryRouter>)
    colar(JSON.stringify(d))
    await userEvent.click(screen.getByRole('button', { name: 'Importar' }))
    expect(importar.mock.lastCall![0].trilha.prazo ?? null).toBeNull()
  })
})
