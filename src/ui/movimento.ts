/** Quanto tempo a comemoração fica na tela antes de o bloco fechar. */
export const COMEMORACAO_MS = 1300
/** Duração de abrir/fechar um bloco (igual à animação .recolher no index.css). */
export const RECOLHER_MS = 450

/** Sem animação para quem pede menos movimento no aparelho (e onde não dá para saber). */
export const semMovimento = () =>
  typeof window.matchMedia !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches
