import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Inicio from './pages/Inicio'
import Trilhas from './pages/Trilhas'
import Trilha from './pages/Trilha'
import Importar from './pages/Importar'
import Progresso from './pages/Progresso'
import Login from './pages/Login'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Inicio />} />
      <Route path="/trilhas" element={<Trilhas />} />
      <Route path="/trilhas/:id" element={<Trilha />} />
      <Route path="/importar" element={<Importar />} />
      <Route path="/progresso" element={<Progresso />} />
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
