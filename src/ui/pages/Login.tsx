import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, supabaseConfigurado } from '../../data/supabase'

const campo = 'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-lg dark:border-slate-700 dark:bg-slate-900'
const botao = 'w-full min-h-11 rounded-xl bg-indigo-600 px-4 py-3 font-medium text-white disabled:opacity-50'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [codigo, setCodigo] = useState('')
  const [etapa, setEtapa] = useState<'email' | 'codigo'>('email')
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  async function enviarEmail(e: FormEvent) {
    e.preventDefault()
    setErro(null); setEnviando(true)
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: true } })
    setEnviando(false)
    if (error) setErro('Não foi possível enviar o código. Confira o e-mail e tente de novo.')
    else setEtapa('codigo')
  }

  async function verificar(e: FormEvent) {
    e.preventDefault()
    setErro(null); setEnviando(true)
    const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: codigo.trim(), type: 'email' })
    setEnviando(false)
    if (error) setErro('Código inválido ou expirado.')
    else navigate('/', { replace: true })
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 p-6">
      <div>
        <h1 className="text-3xl font-semibold">Entrar</h1>
        <p className="mt-1 text-slate-500">Seu painel de estudos em todos os aparelhos.</p>
      </div>
      {!supabaseConfigurado && (
        <p className="rounded-xl bg-amber-100 p-3 text-amber-900">
          Supabase não configurado. Veja <code>docs/setup-supabase.md</code>.
        </p>
      )}
      {etapa === 'email' ? (
        <form onSubmit={enviarEmail} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">E-mail</span>
            <input className={campo} type="email" required autoComplete="email" value={email}
              onChange={(e) => setEmail(e.target.value)} />
          </label>
          <button className={botao} disabled={enviando}>Enviar código</button>
        </form>
      ) : (
        <form onSubmit={verificar} className="flex flex-col gap-3">
          <p className="text-sm text-slate-500">Enviamos um código de 6 dígitos para {email}.</p>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Código</span>
            <input className={`${campo} tracking-[0.4em]`} inputMode="numeric" autoComplete="one-time-code"
              maxLength={6} required value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))} />
          </label>
          <button className={botao} disabled={enviando}>Entrar</button>
          <button type="button" className="min-h-11 text-sm text-indigo-600" onClick={() => { setEtapa('email'); setCodigo('') }}>
            Usar outro e-mail
          </button>
        </form>
      )}
      {erro && <p role="alert" className="text-red-600">{erro}</p>}
    </main>
  )
}
