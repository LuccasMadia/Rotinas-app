import { describe, expect, it, vi } from 'vitest'

const sb = vi.hoisted(() => {
  const resultado = { data: [] as unknown[], error: null }
  const cadeia = { update: vi.fn(), eq: vi.fn(), select: vi.fn() }
  cadeia.update.mockReturnValue(cadeia)
  cadeia.eq.mockReturnValue(cadeia)
  cadeia.select.mockImplementation(async () => resultado)
  return { resultado, cadeia, getSession: vi.fn() }
})
vi.mock('./supabase', () => ({
  supabase: { from: () => sb.cadeia, auth: { getSession: sb.getSession } },
}))

import { executarAcao, sessaoValida } from './repo'

describe('executarAcao', () => {
  it('update que não afeta nenhuma linha falha (para tentar de novo)', async () => {
    sb.resultado.data = []
    await expect(executarAcao({ tipo: 'prazo', trilhaId: 't', prazo: null })).rejects.toThrow()
  })
  it('update que afeta a linha passa', async () => {
    sb.resultado.data = [{ id: 't' }]
    await expect(executarAcao({ tipo: 'arquivar', trilhaId: 't', arquivada: true })).resolves.toBeUndefined()
  })
})

describe('sessaoValida', () => {
  it('false sem sessão ou com erro de rede; true com sessão válida', async () => {
    sb.getSession.mockResolvedValueOnce({ data: { session: null }, error: new Error('Failed to fetch') })
    expect(await sessaoValida()).toBe(false)
    sb.getSession.mockResolvedValueOnce({ data: { session: { expires_at: Date.now() / 1000 + 3600 } }, error: null })
    expect(await sessaoValida()).toBe(true)
    sb.getSession.mockResolvedValueOnce({ data: { session: { expires_at: Date.now() / 1000 - 10 } }, error: null })
    expect(await sessaoValida()).toBe(false)
  })
})
