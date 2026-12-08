import { NavLink, Outlet, useLocation } from 'react-router-dom'
import AvisoDemo from './AvisoDemo'

const itens = [
  { to: '/', rotulo: 'Estudar', icone: '☕' },
  { to: '/trilhas', rotulo: 'Trilhas', icone: '🧭' },
  { to: '/progresso', rotulo: 'Progresso', icone: '🌱' },
]

export default function Layout() {
  const { pathname } = useLocation()
  return (
    <div className="min-h-dvh md:flex">
      <nav className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-1 p-5 md:flex">
        <p className="mb-6 flex items-center gap-2 px-3 font-serif text-2xl font-semibold">
          <span className="grid h-9 w-9 place-items-center rounded-2xl bg-terra text-lg text-sobre-terra">✎</span>
          Estudos
        </p>
        {itens.map((i) => (
          <NavLink key={i.to} to={i.to} end={i.to === '/'}
            className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-full px-4 py-2 font-bold transition ${
              isActive ? 'bg-terra-clara text-terra-texto' : 'text-suave hover:bg-cartao hover:text-tinta'}`}>
            <span aria-hidden className="text-lg">{i.icone}</span>{i.rotulo}
          </NavLink>
        ))}
      </nav>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-32 pt-[max(1.25rem,env(safe-area-inset-top))] md:px-8 md:pt-10">
        <AvisoDemo />
        {/* a chave refaz a animação de entrada a cada troca de tela */}
        <div key={pathname} className="surgir">
          <Outlet />
        </div>
      </main>

      <nav className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 grid grid-cols-3 gap-1 rounded-full border border-borda bg-cartao/90 p-1.5 shadow-[0_10px_30px_-10px_rgb(var(--sombra)/.35)] backdrop-blur md:hidden">
        {itens.map((i) => (
          <NavLink key={i.to} to={i.to} end={i.to === '/'}
            className={({ isActive }) => `flex min-h-12 flex-col items-center justify-center rounded-full text-xs font-bold transition ${
              isActive ? 'bg-terra-clara text-terra-texto' : 'text-suave'}`}>
            <span aria-hidden className="text-lg leading-none">{i.icone}</span>{i.rotulo}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
