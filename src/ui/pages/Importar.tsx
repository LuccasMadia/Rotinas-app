import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useImportar } from '../../data/hooks'
import { plural } from '../../domain/formatos'
import { parseImport, resumoImport } from '../../domain/importacao'
import { garantirPortal } from '../../domain/portal'
import CopiarPrompts from '../components/CopiarPrompts'
import { botao, botaoSec, card, etiqueta, link, sutil, titulo } from '../estilo'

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
  // data da prova escolhida aqui; undefined = usar a do JSON (se houver)
  const [prazo, setPrazo] = useState<string | undefined>(undefined)
  const resultado = useMemo(() => {
    if (!texto.trim()) return null
    const r = parseImport(texto)
    // na faculdade, cada unidade ganha o lembrete do portal (aulas + exercícios) se o JSON não trouxer
    return r.ok ? { ...r, ...garantirPortal(r.dados) } : r
  }, [texto])

  async function lerArquivo(f: File | undefined) {
    if (f) { setTexto(await f.text()); setPrazo(undefined) }
  }

  async function confirmar() {
    if (!resultado?.ok) return
    setEnviando(true); setFalha(null)
    try {
      const d = resultado.dados
      const final = prazo === undefined ? d : { ...d, trilha: { ...d.trilha, prazo: prazo || null } }
      const id = await importar(final)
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
        <p className={etiqueta}>Nova trilha</p>
        <h1 className={titulo}>Importar matéria</h1>
        <p className={sutil}>
          Antes de enviar um conteúdo ao Claude, copie o prompt padrão. <Link className={link} to="/importar/prompt">Ver os prompts completos</Link>
        </p>
      </div>
      <section className={card}>
        <h2 className="mb-3 font-serif text-xl font-semibold">Prompts para o Claude</h2>
        <CopiarPrompts />
      </section>
      <label className={`${botaoSec} cursor-pointer self-start`}>
        Escolher arquivo .json
        <input type="file" accept=".json,application/json" className="sr-only" onChange={(e) => lerArquivo(e.target.files?.[0])} />
      </label>
      <label className="flex flex-col gap-1">
        <span className="text-sm font-bold">Cole o JSON</span>
        <textarea value={texto} onChange={(e) => { setTexto(e.target.value); setPrazo(undefined) }} rows={10} spellCheck={false}
          className="rounded-2xl border-2 border-borda bg-cartao p-3 font-mono text-sm transition focus:border-terra focus:outline-none" />
      </label>

      {resultado && !resultado.ok && (
        <div className={`${card} surgir border-2 border-erro/40 bg-erro-clara`} role="alert">
          <p className="font-bold text-erro">Corrija antes de importar:</p>
          <ul className="mt-2 list-disc pl-5 text-sm">{resultado.erros.map((e) => <li key={e}>{e}</li>)}</ul>
        </div>
      )}

      {resultado?.ok && (() => {
        const r = resumoImport(resultado.dados)
        return (
          <div className={`${card} surgir`}>
            <p className="font-serif text-xl font-semibold"><span aria-hidden className="pulo mr-1 inline-block">📘</span>{resultado.dados.trilha.titulo}</p>
            <p className={sutil}>
              {plural(r.unidades, 'unidade', 'unidades')} · {plural(r.blocos, 'bloco', 'blocos')}
            </p>
            {resultado.dados.trilha.frente === 'faculdade' && (
              <label className="mt-3 flex flex-col gap-1">
                <span className="text-sm font-bold">Data da prova (opcional)</span>
                <input type="date" aria-label="Data da prova (opcional)"
                  value={prazo ?? resultado.dados.trilha.prazo ?? ''} onChange={(e) => setPrazo(e.target.value)}
                  className="min-h-11 rounded-2xl border-2 border-borda bg-papel px-3 font-semibold focus:border-terra focus:outline-none" />
                <span className={sutil}>Dá para escolher ou mudar depois, na página da matéria.</span>
              </label>
            )}
            {resultado.adicionados > 0 && (
              <p className="mt-2 rounded-2xl bg-mel-clara px-3 py-2 text-sm font-semibold text-mel">
                <span aria-hidden>🏫 </span>
                <span>+ {plural(resultado.adicionados, 'lembrete', 'lembretes')} do portal da faculdade (aulas e exercícios de cada unidade)</span>
              </p>
            )}
            <button className={`${botao} mt-4 w-full`} disabled={!online || enviando} onClick={confirmar}>
              {enviando ? 'Importando…' : 'Importar'}
            </button>
            {!online && <p className={`${sutil} mt-2`}>Importar precisa de internet.</p>}
          </div>
        )
      })()}
      {falha && <p role="alert" className="font-bold text-erro">{falha}</p>}
    </div>
  )
}
