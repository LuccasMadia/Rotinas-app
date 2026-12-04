import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient } from '@tanstack/react-query'
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client'
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister'
import { del, get, set } from 'idb-keyval'
import './index.css'
import App from './ui/App'
import Sincronizador from './data/Sincronizador'

const SETE_DIAS = 7 * 24 * 60 * 60 * 1000
const queryClient = new QueryClient({
  defaultOptions: { queries: { gcTime: SETE_DIAS, retry: 1, networkMode: 'offlineFirst' } },
})
const persister = createAsyncStoragePersister({
  storage: { getItem: (k) => get(k), setItem: (k, v) => set(k, v), removeItem: (k) => del(k) },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PersistQueryClientProvider client={queryClient} persistOptions={{ persister, maxAge: SETE_DIAS }}>
      <Sincronizador />
      <App />
    </PersistQueryClientProvider>
  </StrictMode>,
)
