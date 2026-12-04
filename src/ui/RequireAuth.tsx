import { useEffect, useState, type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { isAuthRetryableFetchError } from '@supabase/supabase-js'
import { supabase } from '../data/supabase'

type Estado = 'verificando' | 'dentro' | 'fora'

/**
 * Sem internet, o refresh do token falha com erro de rede: nesse caso o usuário continua no app
 * (dados em cache + fila offline). Só vai para o login quando não há sessão de verdade ou ao sair.
 */
export default function RequireAuth({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>('verificando')
  useEffect(() => {
    let ativo = true
    supabase.auth.getSession().then(({ data, error }) => {
      if (!ativo) return
      if (data.session || (error && isAuthRetryableFetchError(error))) setEstado('dentro')
      else setEstado((e) => (e === 'dentro' ? e : 'fora'))
    })
    const { data } = supabase.auth.onAuthStateChange((evento, sessao) => {
      if (evento === 'SIGNED_OUT') setEstado('fora')
      else if (sessao) setEstado('dentro')
    })
    return () => { ativo = false; data.subscription.unsubscribe() }
  }, [])
  if (estado === 'verificando') return null
  if (estado === 'fora') return <Navigate to="/login" replace />
  return <>{children}</>
}
