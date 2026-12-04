import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useImportar } from '../../data/hooks'
import { plural } from '../../domain/formatos'
import { parseImport, resumoImport } from '../../domain/importacao'
import CopiarPrompts from '../components/CopiarPrompts'
import { botao, botaoSec, card, sutil, titulo } from '../estilo'

function useOnline() {
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false)
    window.addEventListener('online', on); window.addEventListener('offline', off)
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off) }
  }, [])
  return online
}

export default function Importar() {
  const importar = useImportar()
  const navigate = useNavigate()
  const online = useOnline()
  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [falha, setFalha] = useState<string | null>(null)
  const resultado = useMemo(() => (texto.trim() ? parseImport(texto) : null), [texto])

  async function lerArquivo(f: File | undefined) {
    if (f) setTexto(await f.text())
  }

  async function confirmar() {
    if (!resultado?.ok) return
    setEnviando(true); setFalha(null)
    try {
      const id = await importar(resultado.dados)
      navigate(`/trilhas/${id}`)
    } catch (e) {
      setFalha(`Não foi possível importar: ${(e as Error).message}`)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className={titulo}>Importar matéria</h1>
        <p className={sutil}>
          Antes de enviar um conteúdo ao Claude, copie o prompt padrão. <Link className="text-indigo-600 underline" to="/importar/prompt">Ver os prompts completos</Link>
        </p>
      </div>
      <section className={card}>
        <h2 className="mb-2 font-semibold">Prompts para o Claude</h2>
        <CopiarPrompts />
      </section>
      <label className={`${botaoSec} cursor-pointer self-start`}>
        Escolher arquivo .json
        <input type="file" accept=".json,application/json" className="sr-only" onChange={(e) => lerArquivo(e.target.files?.[0])} />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Cole o JSON</span>
        <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={10} spellCheck={false}
          className="rounded-xl border border-slate-300 bg-white p-3 font-mono text-sm dark:border-slate-700 dark:bg-slate-900" />
      </label>

      {resultado && !resultado.ok && (
        <div className={`${card} border-red-300 dark:border-red-900`} role="alert">
          <p className="font-medium text-red-700 dark:text-red-400">Corrija antes de importar:</p>
          <ul className="mt-2 list-disc pl-5 text-sm">{resultado.erros.map((e) => <li key={e}>{e}</li>)}</ul>
        </div>
      )}

      {resultado?.ok && (() => {
        const r = resumoImport(resultado.dados)
        return (
          <div className={card}>
            <p className="text-lg font-semibold">{resultado.dados.trilha.titulo}</p>
            <p className={sutil}>
              {plural(r.unidades, 'unidade', 'unidades')} · {plural(r.blocos, 'bloco', 'blocos')}
            </p>
            <button className={`${botao} mt-4 w-full`} disabled={!online || enviando} onClick={confirmar}>
              {enviando ? 'Importando…' : 'Importar'}
            </button>
            {!online && <p className={`${sutil} mt-2`}>Importar precisa de internet.</p>}
          </div>
        )
      })()}
      {falha && <p role="alert" className="text-red-600">{falha}</p>}
    </div>
  )
}
