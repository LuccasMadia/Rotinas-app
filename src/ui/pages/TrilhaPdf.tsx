import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useDados } from '../../data/hooks'
import { NOME_FRENTE, plural } from '../../domain/formatos'
import type { Bloco, Questao } from '../../domain/types'
import Markdown from '../components/Markdown'
import { botao, botaoSec } from '../estilo'

const LETRAS = 'ABCDEFGH'
const dataLonga = (dia: string) => dia.split('-').reverse().join('/')

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="mt-3">
      <p className="text-xs font-extrabold uppercase tracking-wider text-terra-texto">{titulo}</p>
      {children}
    </div>
  )
}

function Questoes({ bloco, questoes }: { bloco: Bloco; questoes: Questao[] }) {
  return (
    <ol data-testid={`questoes-${bloco.titulo}`} className="mt-2 flex flex-col gap-3">
      {questoes.map((q, i) => (
        <li key={i} className="questao">
          <p className="font-semibold"><span>{i + 1}. </span><span>{q.enunciado}</span></p>
          <ul className="mt-1 flex flex-col gap-0.5 pl-4">
            {q.alternativas.map((a, j) => (
              <li key={j}><span className="font-bold">{LETRAS[j]}) </span><span>{a}</span></li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}

/** Versão para imprimir / salvar como PDF: conteúdo da matéria fiel ao material, blocos e gabarito no fim. */
export default function TrilhaPdf() {
  const { id } = useParams()
  const { trilhas, carregando } = useDados()
  const trilha = trilhas.find((t) => t.id === id)

  // o nome do arquivo ao salvar como PDF vem do título da página
  useEffect(() => {
    if (!trilha) return
    const antes = document.title
    document.title = trilha.titulo
    return () => { document.title = antes }
  }, [trilha])

  if (!trilha) return <p className="p-6">{carregando ? 'Carregando…' : 'Trilha não encontrada.'}</p>

  const quizzes = trilha.unidades.flatMap((u) => u.blocos.filter((b) => b.quiz?.length))
  const totalBlocos = trilha.unidades.reduce((s, u) => s + u.blocos.length, 0)

  return (
    <div className="folha mx-auto min-h-dvh max-w-3xl px-6 py-8 leading-relaxed">
      <div className="nao-imprimir mb-6 flex flex-wrap items-center gap-3 rounded-2xl bg-terra-clara p-4">
        <button className={botao} onClick={() => window.print()}>Salvar como PDF</button>
        <Link to={`/trilhas/${trilha.id}`} className={botaoSec}>Voltar</Link>
        <p className="text-sm text-suave">Na janela de impressão, escolha "Salvar como PDF". No iPad: Compartilhar → Imprimir → Salvar em Arquivos.</p>
      </div>

      <header className="mb-8 border-b-4 border-terra pb-4">
        <p className="text-sm font-bold uppercase tracking-wider text-suave">{NOME_FRENTE[trilha.frente]}</p>
        <h1 className="font-serif text-4xl font-semibold">{trilha.titulo}</h1>
        <p className="mt-2 text-suave">
          {trilha.prazo && <>Prova em {dataLonga(trilha.prazo)} · </>}
          {plural(trilha.unidades.length, 'unidade', 'unidades')} · {plural(totalBlocos, 'bloco', 'blocos')}
        </p>
      </header>

      {trilha.unidades.map((u, ui) => (
        <section key={u.id} className={ui > 0 ? 'quebra' : ''}>
          <h2 className="mb-2 font-serif text-2xl font-semibold text-terra-texto">{u.titulo}</h2>
          {u.resumo && (
            <div className="mb-6">
              <p className="text-xs font-extrabold uppercase tracking-wider text-suave">Conteúdo da unidade</p>
              <Markdown>{u.resumo}</Markdown>
            </div>
          )}
          {u.blocos.map((b) => {
            const portal = b.tipo === 'portal'
            return (
              <div key={b.id} className="bloco-pdf mb-5 rounded-2xl border border-borda p-4">
                <h3 className="font-serif text-lg font-semibold">{portal ? '🏫 ' : ''}{b.titulo}</h3>
                {b.avisos && <Secao titulo="Avisos"><Markdown>{b.avisos}</Markdown></Secao>}
                {b.saber.trim() && <Secao titulo={portal ? 'Por que importa' : 'O que você precisa saber'}><Markdown>{b.saber}</Markdown></Secao>}
                {b.atividade.trim() && <Secao titulo={portal ? 'O que fazer no portal' : 'Sugestão para o iPad'}><Markdown>{b.atividade}</Markdown></Secao>}
                {b.exercicios && <Secao titulo="Exercícios"><Markdown>{b.exercicios}</Markdown></Secao>}
                {b.quiz && b.quiz.length > 0 && <Secao titulo="Questões"><Questoes bloco={b} questoes={b.quiz} /></Secao>}
                {b.tipo === 'simulado' && <p className="mt-2 text-sm text-suave">O simulado junta todas as questões da matéria — faça no app.</p>}
              </div>
            )
          })}
        </section>
      ))}

      {quizzes.length > 0 && (
        <section className="quebra" data-testid="gabarito">
          <h2 className="mb-3 font-serif text-2xl font-semibold text-terra-texto">Gabarito</h2>
          {quizzes.map((b) => (
            <div key={b.id} className="mb-4">
              <h3 className="font-serif text-lg font-semibold">{b.titulo}</h3>
              <ol className="mt-1 flex flex-col gap-1.5">
                {b.quiz!.map((q, i) => (
                  <li key={i} className="questao">
                    <strong>{i + 1}. {LETRAS[q.correta]}</strong>
                    {q.explicacao && <> — <span>{q.explicacao}</span></>}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}
