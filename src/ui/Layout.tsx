import { NavLink, Outlet } from 'react-router-dom'
import AvisoDemo from './AvisoDemo'

const itens = [
  { to: '/', rotulo: 'Estudar', icone: '▶' },
  { to: '/trilhas', rotulo: 'Trilhas', icone: '☰' },
  { to: '/progresso', rotulo: 'Progresso', icone: '▦' },
]

export default function Layout() {
  const classe = ({ isActive }: { isActive: boolean }) =>
    `flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 font-medium ${
      isActive ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300' : 'text-slate-600 dark:text-slate-400'
    }`
  return (
    <div className="min-h-dvh md:flex">
      <nav className="sticky top-0 hidden h-dvh w-56 shrink-0 flex-col gap-1 border-r border-slate-200 p-4 md:flex dark:border-slate-800">
        <p className="mb-4 px-3 text-lg font-semibold">Estudos</p>
        {itens.map((i) => (
          <NavLink key={i.to} to={i.to} end={i.to === '/'} className={classe}>
            <span aria-hidden>{i.icone}</span>{i.rotulo}
          </NavLink>
        ))}
      </nav>
      <main className="mx-auto w-full max-w-3xl flex-1 p-4 pb-28 md:p-8">
        <AvisoDemo />
        <Outlet />
      </main>
      <nav className="fixed inset-x-0 bottom-0 grid grid-cols-3 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden dark:border-slate-800 dark:bg-slate-950/95">
        {itens.map((i) => (
          <NavLink key={i.to} to={i.to} end={i.to === '/'}
            className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center text-xs ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500'}`}>
            <span aria-hidden className="text-lg">{i.icone}</span>{i.rotulo}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
