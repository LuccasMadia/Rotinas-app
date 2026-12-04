/** Separa o Markdown do prompt fixo em seções "## ..." e gera o texto pronto para copiar. */
export function extrairPrompts(md: string): { titulo: string; texto: string }[] {
  return md
    .replace(/\r\n/g, '\n')
    .split(/^## /m)
    .slice(1)
    .map((secao) => {
      const [titulo, ...resto] = secao.split('\n')
      const texto = resto
        .join('\n')
        .split('\n')
        .map((l) => l.replace(/^> ?/, ''))
        .join('\n')
        .trim()
      return { titulo: titulo.trim(), texto }
    })
}
