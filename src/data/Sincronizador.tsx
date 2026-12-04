import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { sincronizar } from './hooks'

/** Envia a fila offline ao abrir o app, ao voltar a conexão e ao voltar para a aba. */
export default function Sincronizador() {
  const qc = useQueryClient()
  useEffect(() => {
    const rodar = () => { if (navigator.onLine) void sincronizar(qc) }
    rodar()
    const visivel = () => { if (document.visibilityState === 'visible') rodar() }
    window.addEventListener('online', rodar)
    document.addEventListener('visibilitychange', visivel)
    return () => {
      window.removeEventListener('online', rodar)
      document.removeEventListener('visibilitychange', visivel)
    }
  }, [qc])
  return null
}
