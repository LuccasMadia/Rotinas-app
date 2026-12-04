import type { ComponentType, ReactNode } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import RequireAuth from './RequireAuth'
import Layout from './Layout'
import Inicio from './pages/Inicio'
import Trilhas from './pages/Trilhas'
import Trilha from './pages/Trilha'
import Importar from './pages/Importar'
import PromptGerar from './pages/PromptGerar'
import Progresso from './pages/Progresso'
import Login from './pages/Login'

type Guard = ComponentType<{ children: ReactNode }>

export function AppRoutes({ Guard = RequireAuth }: { Guard?: Guard }) {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Guard><Layout /></Guard>}>
        <Route path="/" element={<Inicio />} />
        <Route path="/trilhas" element={<Trilhas />} />
        <Route path="/trilhas/:id" element={<Trilha />} />
        <Route path="/importar" element={<Importar />} />
        <Route path="/importar/prompt" element={<PromptGerar />} />
        <Route path="/progresso" element={<Progresso />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
