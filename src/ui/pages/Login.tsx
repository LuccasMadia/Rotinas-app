import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, supabaseConfigurado } from '../../data/supabase'
import { botao as botaoBase, card, link, sutil } from '../estilo'

const campo = 'w-full rounded-2xl border-2 border-borda bg-papel px-4 py-3 text-lg transition focus:border-terra focus:outline-none'
const botao = `${botaoBase} w-full py-3`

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
      <div className="surgir">
        <span className="mb-4 grid h-14 w-14 place-items-center rounded-3xl bg-terra text-2xl text-sobre-terra" aria-hidden>✎</span>
        <h1 className="font-serif text-4xl font-semibold">Entrar</h1>
        <p className={`${sutil} mt-1`}>Seu caderno de estudos em todos os aparelhos.</p>
      </div>
      {!supabaseConfigurado && (
        <p className="rounded-2xl border-2 border-dashed border-mel-borda bg-mel-clara p-3 text-mel">
          Supabase não configurado. Veja <code>docs/setup-supabase.md</code>.
        </p>
      )}
      {etapa === 'email' ? (
        <form onSubmit={enviarEmail} className={`${card} surgir flex flex-col gap-3`}>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-bold">E-mail</span>
            <input className={campo} type="email" required autoComplete="email" value={email}
              onChange={(e) => setEmail(e.target.value)} />
          </label>
          <button className={botao} disabled={enviando}>Enviar código</button>
        </form>
      ) : (
        <form onSubmit={verificar} className={`${card} surgir flex flex-col gap-3`}>
          <p className={sutil}>Enviamos um código de 6 dígitos para {email}.</p>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-bold">Código</span>
            <input className={`${campo} tracking-[0.4em]`} inputMode="numeric" autoComplete="one-time-code"
              maxLength={6} required value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ''))} />
          </label>
          <button className={botao} disabled={enviando}>Entrar</button>
          <button type="button" className={`${link} min-h-11 text-sm`} onClick={() => { setEtapa('email'); setCodigo('') }}>
            Usar outro e-mail
          </button>
        </form>
      )}
      {erro && <p role="alert" className="font-bold text-erro">{erro}</p>}
    </main>
  )
}
