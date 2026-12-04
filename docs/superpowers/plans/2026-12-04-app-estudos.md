# App de Rotina de Estudos — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** PWA pessoal que organiza matérias em trilhas de blocos de estudo importadas por JSON, recomenda o próximo bloco pela urgência das provas e pelo tempo parado, acompanha sequência de dias e sincroniza entre iPad, celular e notebook.

**Architecture:** SPA React + TypeScript (Vite) instalável como PWA. Toda a regra de negócio (datas, importação, ritmo, sequência, recomendação, simulado) fica em `src/domain/` como funções puras testadas com Vitest. Supabase dá auth (código OTP por e-mail) e Postgres com RLS; TanStack Query mantém o cache persistido em IndexedDB e uma fila local envia escritas feitas offline.

**Tech Stack:** Vite, React 18, TypeScript, React Router, Tailwind CSS v4, zod, @supabase/supabase-js, @tanstack/react-query + persister IndexedDB (idb-keyval), react-markdown, vite-plugin-pwa, Vitest + React Testing Library. Gerenciador: npm.

**Spec:** `docs/superpowers/specs/2026-12-04-app-estudos-design.md`

## Global Constraints

- Todo texto de interface em português; tom gentil, sem culpa ("Faz 3 dias — que tal um bloco curto pra voltar?").
- "Dia" sempre calculado no fuso `America/Sao_Paulo`; datas de dia trafegam como string `YYYY-MM-DD`.
- Um único usuário; Supabase free + Vercel hobby; nenhuma chamada a API de IA.
- Toda tabela com `user_id` e RLS `user_id = auth.uid()`.
- Login só por código de 6 dígitos no e-mail (Supabase email OTP), digitado no app. Sem link mágico.
- Alvos de toque ≥ 44px; tema claro/escuro segue o sistema; layout funciona em iPad (retrato e paisagem), notebook e celular (coluna única + navegação inferior).
- Importação: um JSON = uma trilha completa nova (`versao: 1`); arquivo `.json` ou texto colado.
- Fora da v1: push, geração por IA, editor de blocos, mesclar/substituir trilhas, multiusuário.

## Review Focus

1. Texto colado do chat vem com cercas ```` ```json ```` ou frase antes/depois do JSON → importação deve extrair o objeto e funcionar (teste na Task 3).
2. Conclusão às 23:30 de São Paulo (02:30 UTC do dia seguinte) → conta para o dia de São Paulo na sequência (teste nas Tasks 2 e 5).
3. Dia da prova / prazo já passado / prazo editado para o passado → ritmo não divide por zero; dia da prova = 1 dia restante; depois dele, estado `prazo_passou` (teste na Task 4).
4. Marcar bloco concluído sem internet e recarregar o app → conclusão continua visível e é enviada quando a conexão volta, na ordem (teste na Task 9).
5. Nenhuma trilha, todas arquivadas ou todas concluídas → tela Início mostra estado vazio adequado em vez de quebrar (testes nas Tasks 6 e 12).

---

## File Structure

```
src/
  domain/            # puro, sem React/Supabase
    types.ts         # tipos do domínio
    datas.ts         # fuso SP, diferença de dias
    importacao.ts    # schema zod, parseImport, resumoImport
    ritmo.ts         # calcularRitmo
    sequencia.ts     # calcularSequencia, historicoDias
    recomendacao.ts  # recomendar, blocoRetomada
    simulado.ts      # montarSimulado
  data/
    supabase.ts      # client
    repo.ts          # leitura/escrita no Supabase (mapeia linhas ↔ tipos)
    filaOffline.ts   # fila de ações persistida
    hooks.ts         # hooks TanStack Query + mutations otimistas
  ui/
    App.tsx, Layout.tsx, rotas
    pages/ Login.tsx Inicio.tsx Trilhas.tsx Trilha.tsx Importar.tsx Progresso.tsx
    components/ AnelProgresso.tsx MapaMetro.tsx BlocoCard.tsx Quiz.tsx Markdown.tsx
supabase/migrations/0001_init.sql
examples/trilha-exemplo.json
docs/prompt-gerar-trilha.md
```

## Shared Types (`src/domain/types.ts`, criado na Task 2)

```ts
export type Frente = 'faculdade' | 'kiwify' | 'ingles' | 'outro'
export type TipoBloco = 'conteudo' | 'quiz' | 'revisao' | 'simulado' | 'vespera'
export type Tag = 'Ler' | 'iPad' | 'Praticar'
export type Dia = string // 'YYYY-MM-DD'

export interface Questao { enunciado: string; alternativas: string[]; correta: number; explicacao: string }
export interface Bloco {
  id: string; trilhaId: string; unidadeId: string; ordem: number; titulo: string
  tipo: TipoBloco; duracaoMin: number; tags: Tag[]
  saber: string; atividade: string; avisos: string | null; exercicios: string | null
  quiz: Questao[] | null
}
export interface Unidade { id: string; trilhaId: string; ordem: number; titulo: string; blocos: Bloco[] }
export interface Trilha {
  id: string; titulo: string; frente: Frente; prazo: Dia | null; cor: string
  arquivada: boolean; criadaEm: string; unidades: Unidade[]
}
export interface Conclusao { blocoId: string; concluidoEm: string } // ISO timestamp
```

Helper (também em `types.ts`): `blocosEmOrdem(t: Trilha): Bloco[]` — blocos achatados por (unidade.ordem, bloco.ordem).

---

### Task 1: Scaffold do projeto

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx`, `src/ui/App.tsx`, `src/index.css`, `src/test/setup.ts`, `.gitignore`, `.env.example`
- Test: `src/ui/App.test.tsx`

**Interfaces:**
- Produces: `npm run dev | build | test`; `App` com rotas `/login`, `/` (Início), `/trilhas`, `/trilhas/:id`, `/importar`, `/progresso` (páginas placeholder por enquanto); `.env.example` com `VITE_SUPABASE_URL=` e `VITE_SUPABASE_ANON_KEY=`.

- [ ] **Step 1:** Criar projeto Vite React-TS na raiz (substituir o `package-lock.json` vazio), instalar deps do Tech Stack, configurar Tailwind v4, Vitest (`environment: 'jsdom'`, setup com `@testing-library/jest-dom`), `vite-plugin-pwa` (`registerType: 'autoUpdate'`, manifest `name: "Estudos"`, `lang: "pt-BR"`, `display: "standalone"`, ícones 192/512 e `apple-touch-icon` 180), meta `apple-mobile-web-app-capable` no `index.html`.
- [ ] **Step 2: Teste** `App.test.tsx`: renderizar `App` em `MemoryRouter` na rota `/progresso` e esperar `getByRole('heading', { name: 'Progresso' })`.
- [ ] **Step 3:** `npm test` → PASS; `npm run build` → sucesso, gera `dist/sw.js` e `dist/manifest.webmanifest`.
- [ ] **Step 4: Commit** `chore: scaffold vite react pwa`.

### Task 2: Tipos e datas (fuso São Paulo)

**Files:**
- Create: `src/domain/types.ts`, `src/domain/datas.ts`
- Test: `src/domain/datas.test.ts`

**Interfaces:**
- Produces:
  - `diaSP(instante: Date | string): Dia` — dia de calendário em `America/Sao_Paulo` (use `Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' })`).
  - `hojeSP(agora?: Date): Dia`
  - `diffDias(de: Dia, ate: Dia): number` — `ate - de` em dias inteiros (calcular via `Date.UTC` das partes, nunca via fuso local).
  - `somarDias(dia: Dia, n: number): Dia`
  - `blocosEmOrdem(t: Trilha): Bloco[]`

- [ ] **Step 1: Testes**
  ```ts
  expect(diaSP('2026-12-05T02:30:00Z')).toBe('2026-12-04')   // 23:30 em SP
  expect(diaSP('2026-12-05T03:00:00Z')).toBe('2026-12-05')
  expect(diffDias('2027-02-03', '2027-02-15')).toBe(12)
  expect(diffDias('2026-12-31', '2027-01-01')).toBe(1)
  expect(somarDias('2027-02-28', 1)).toBe('2027-03-01')
  // blocosEmOrdem: unidades e blocos fora de ordem no array → saem ordenados por (unidade.ordem, bloco.ordem)
  ```
- [ ] **Step 2:** `npx vitest run src/domain/datas.test.ts` → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** Rodar → PASS.
- [ ] **Step 5: Commit** `feat(domain): tipos e datas no fuso de SP`.

### Task 3: Importação (schema JSON v1)

**Files:**
- Create: `src/domain/importacao.ts`, `examples/trilha-exemplo.json`
- Test: `src/domain/importacao.test.ts`

**Interfaces:**
- Consumes: tipos da Task 2.
- Produces:
  ```ts
  export interface ImportV1 { versao: 1; trilha: { titulo: string; frente: Frente; prazo?: Dia | null;
    unidades: { titulo: string; blocos: BlocoImport[] }[] } }
  export interface BlocoImport { titulo: string; tipo: TipoBloco; duracao_min: number; tags: Tag[];
    saber?: string; atividade?: string; avisos?: string; exercicios?: string; quiz?: Questao[] }
  export function parseImport(texto: string): { ok: true; dados: ImportV1 } | { ok: false; erros: string[] }
  export function resumoImport(d: ImportV1): { unidades: number; blocos: number; minutosTotais: number }
  ```

Regras de validação (zod + `superRefine`):
- `versao === 1`; `frente` ∈ Frente; `prazo` ausente/null ou `YYYY-MM-DD` válido.
- ≥ 1 unidade, cada uma com ≥ 1 bloco; `duracao_min` inteiro 5–120; `tags` ⊆ Tag.
- `tipo: 'conteudo'` exige `saber` e `atividade` não vazios.
- `tipo: 'quiz'` exige `quiz` com ≥ 1 questão. `simulado` pode vir sem `quiz`.
- Questão: 4–5 `alternativas`, `correta` inteiro dentro do intervalo, `explicacao` não vazia.
- Mensagens: caminho em português, 1-based: `"unidade 2, bloco 3: falta \`saber\`"`, `"unidade 1, bloco 4, questão 2: \`correta\` fora das alternativas"`. JSON inválido → `"O texto não é um JSON válido."`.
- Antes do `JSON.parse`: remover cercas ```` ```json ```` / ```` ``` ```` e, se ainda houver texto em volta, usar o trecho do primeiro `{` ao último `}`.

`examples/trilha-exemplo.json`: matéria fictícia de faculdade, prazo definido, 2 unidades × (3 blocos `conteudo` + 1 `quiz`), unidade final "Reta final" com `revisao`, `simulado` (sem quiz) e `vespera`; um bloco com `avisos`, um com `exercicios`.

- [ ] **Step 1: Testes**
  - `examples/trilha-exemplo.json` → `ok: true`; `resumoImport` = `{ unidades: 3, blocos: 11, minutosTotais: <soma do arquivo> }`.
  - mesmo conteúdo envolto em `"Aqui está:\n```json\n...\n```\nBons estudos!"` → `ok: true`.
  - remover `saber` do bloco 3 da unidade 2 → erros contém `"unidade 2, bloco 3: falta \`saber\`"`.
  - `correta: 7` → erro contendo `"questão 1"` e `"correta"`.
  - `"{oops"` → `erros = ["O texto não é um JSON válido."]`.
  - `prazo: "15/02/2027"` → erro contendo `"prazo"`.
- [ ] **Step 2:** Rodar → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** Rodar → PASS.
- [ ] **Step 5: Commit** `feat(domain): validação da importação JSON v1`.

### Task 4: Ritmo por trilha

**Files:**
- Create: `src/domain/ritmo.ts`
- Test: `src/domain/ritmo.test.ts`

**Interfaces:**
- Consumes: `diffDias`, `blocosEmOrdem`.
- Produces:
  ```ts
  export type EstadoTrilha = 'sem_prazo' | 'em_andamento' | 'prazo_passou' | 'concluida'
  export interface RitmoTrilha { feitos: number; total: number; blocosRestantes: number;
    tempoRestanteMin: number; diasRestantes: number | null; ritmo: number | null; estado: EstadoTrilha;
    proximoBloco: Bloco | null }
  export function calcularRitmo(t: Trilha, concluidos: Set<string>, hoje: Dia): RitmoTrilha
  export function formatarRitmo(r: number): string // "≈ 1,5 bloco/dia", vírgula decimal, 1 casa; "bloco" se < 2, "blocos" se ≥ 2
  ```
- Regras: `diasRestantes = max(1, diffDias(hoje, prazo))`; `ritmo = blocosRestantes / diasRestantes`. `concluida` se não restam blocos (tem precedência); `prazo_passou` se `hoje > prazo` (então `ritmo = null`, `diasRestantes = 0`); sem prazo → `sem_prazo`, `ritmo = null`. `proximoBloco` = primeiro não concluído em `blocosEmOrdem`.

- [ ] **Step 1: Testes**
  - prazo `2027-02-15`, hoje `2027-02-03`, 18 restantes → `diasRestantes 12`, `ritmo 1.5`, `formatarRitmo(1.5) === '≈ 1,5 bloco/dia'`.
  - hoje = dia da prova, 3 restantes → `diasRestantes 1`, `ritmo 3`, `formatarRitmo(3) === '≈ 3,0 blocos/dia'`.
  - hoje `2027-02-16` → `estado 'prazo_passou'`, `ritmo null`.
  - todos concluídos com prazo passado → `estado 'concluida'`.
  - `tempoRestanteMin` soma só os não concluídos; `proximoBloco` pula blocos concluídos fora de ordem.
- [ ] **Step 2:** FAIL. **Step 3:** Implementar. **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat(domain): cálculo de ritmo`.

### Task 5: Sequência e histórico

**Files:**
- Create: `src/domain/sequencia.ts`
- Test: `src/domain/sequencia.test.ts`

**Interfaces:**
- Consumes: `diaSP`, `diffDias`, `somarDias`.
- Produces:
  ```ts
  export interface InfoSequencia { sequencia: number; estudouHoje: boolean;
    diasSemEstudar: number | null; precisaRetomada: boolean }
  export function calcularSequencia(c: Conclusao[], hoje: Dia): InfoSequencia
  export function historicoDias(c: Conclusao[], hoje: Dia, semanas: number): { dia: Dia; blocos: number }[]
  ```
- Regras: dia estudado = ≥ 1 conclusão com `diaSP(concluidoEm)` nesse dia. `sequencia` conta dias consecutivos terminando hoje (se estudou hoje) ou ontem (se não). `diasSemEstudar = diffDias(ultimoDiaEstudado, hoje)` (0 se estudou hoje; `null` se nunca estudou). `precisaRetomada = diasSemEstudar !== null && diasSemEstudar >= 2`. `historicoDias` devolve `semanas*7` dias terminando em `hoje`, em ordem crescente.

- [ ] **Step 1: Testes**
  - conclusões em 02, 03, 04/12 (SP), hoje 04 → `sequencia 3`, `estudouHoje true`.
  - mesmas, hoje 05 → `sequencia 3`, `estudouHoje false`, `diasSemEstudar 1`, `precisaRetomada false`.
  - hoje 07 → `sequencia 0`, `diasSemEstudar 3`, `precisaRetomada true`.
  - conclusão `2026-12-05T02:30:00Z` com hoje `2026-12-04` → `estudouHoje true`.
  - sem conclusões → `{ sequencia: 0, estudouHoje: false, diasSemEstudar: null, precisaRetomada: false }`.
  - `historicoDias(..., 2)` tem 14 itens, último = hoje, contagem certa.
- [ ] **Step 2:** FAIL. **Step 3:** Implementar. **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat(domain): sequência de dias e histórico`.

### Task 6: Recomendação "Estudar agora"

**Files:**
- Create: `src/domain/recomendacao.ts`
- Test: `src/domain/recomendacao.test.ts`

**Interfaces:**
- Consumes: `calcularRitmo`, `blocosEmOrdem`, `diaSP`, `diffDias`.
- Produces:
  ```ts
  export type Minutos = 30 | 60 | 90
  export interface Recomendacao { modo: 'apertado' | 'folgado'; ranking: Trilha[]; sugestao: Bloco[] }
  export function recomendar(trilhas: Trilha[], c: Conclusao[], hoje: Dia, minutos: Minutos): Recomendacao
  export function blocoRetomada(t: Trilha, concluidos: Set<string>): Bloco | null // pendente de menor duracaoMin; empate → o primeiro na ordem
  ```
- Regras:
  - Elegíveis: `!arquivada` e estado ≠ `concluida`. Trilha `prazo_passou` é tratada como sem prazo.
  - Tempo parado da trilha = `diffDias(dia da última conclusão de um bloco dela, hoje)`; nunca estudada = `Infinity`.
  - **apertado** se alguma elegível com prazo tem `ritmo > 0.5`: com prazo (ritmo desc; empate → prazo mais próximo), depois sem prazo (tempo parado desc).
  - **folgado** caso contrário: todas por tempo parado desc; empate → com prazo primeiro.
  - `sugestao`: percorre o ranking; de cada trilha pega blocos pendentes consecutivos (a partir do `proximoBloco`) enquanto a soma de `duracaoMin` ≤ `minutos`; só passa para a próxima trilha quando a atual acaba. Sempre ≥ 1 bloco se houver alguma elegível, mesmo que o primeiro passe de `minutos`.
  - Nenhuma elegível → `{ modo: 'folgado', ranking: [], sugestao: [] }`.

- [ ] **Step 1: Testes**
  - Faculdade com ritmo 1.5 + Kiwify parada há 10 dias → `apertado`, ranking[0] = faculdade.
  - Faculdade com ritmo 0.3 (estudada ontem) + Kiwify parada há 10 dias → `folgado`, ranking[0] = Kiwify.
  - Duas com prazo, ritmos 2.0 e 1.0 → a de 2.0 primeiro.
  - `minutos 90`, trilha do topo com pendentes de 40, 40, 40 → `sugestao` com 2 blocos da mesma trilha.
  - `minutos 30`, próximo bloco tem 45 → `sugestao` com esse 1 bloco.
  - Topo com só 1 bloco pendente de 30, `minutos 60` → 2.º bloco vem da próxima trilha.
  - Sem trilhas / todas arquivadas / todas concluídas → `ranking []`, `sugestao []`.
  - `blocoRetomada`: pendentes de 40, 15, 15 → o primeiro de 15.
- [ ] **Step 2:** FAIL. **Step 3:** Implementar. **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat(domain): recomendação do próximo bloco`.

### Task 7: Simulado

**Files:**
- Create: `src/domain/simulado.ts`
- Test: `src/domain/simulado.test.ts`

**Interfaces:**
- Produces: `montarSimulado(t: Trilha, rng?: () => number): Questao[]` e `questoesDoBloco(b: Bloco, t: Trilha, rng?): Questao[]` (se `b.tipo === 'simulado' && !b.quiz` → `montarSimulado`; senão `b.quiz ?? []`).
- Regras: junta `quiz` de todos os blocos que não são `simulado`, embaralha questões (Fisher–Yates com `rng`, padrão `Math.random`) e as alternativas de cada uma, remapeando `correta`.

- [ ] **Step 1: Testes** — com exemplo da Task 3: total de questões = soma dos quizzes; para toda questão, `alternativas[correta]` é o mesmo texto da original; com `rng` fixo o resultado é determinístico; bloco `quiz` comum devolve seu próprio quiz.
- [ ] **Step 2:** FAIL. **Step 3:** Implementar. **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat(domain): montagem do simulado`.

### Task 8: Supabase — schema, RPC e login por código

**Files:**
- Create: `supabase/migrations/0001_init.sql`, `src/data/supabase.ts`, `src/ui/pages/Login.tsx`, `src/ui/RequireAuth.tsx`, `docs/setup-supabase.md`
- Modify: `src/ui/App.tsx`
- Test: `src/ui/pages/Login.test.tsx`

**Interfaces:**
- Produces: `supabase` client (de `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY`); `RequireAuth` envolve todas as rotas exceto `/login`; RPC `importar_trilha(dados jsonb) returns uuid`.

SQL (`0001_init.sql`): tabelas exatamente como spec §7.5 — `trilhas`, `unidades`, `blocos` (`tags text[]`, `quiz jsonb`, `tipo` com check dos 5 valores, `frente` com check dos 4 valores), `conclusoes(bloco_id uuid primary key references blocos on delete cascade, user_id, concluido_em timestamptz)`, `tentativas_quiz`. `user_id uuid not null default auth.uid()`, RLS ligada com policy `user_id = auth.uid()` para all. `cor` default escolhida pela RPC a partir de uma paleta fixa de 6 cores (rodízio pelo número de trilhas existentes). `importar_trilha` (`security invoker`) insere trilha, unidades e blocos com `ordem` = índice (base 0) numa transação e retorna o id da trilha.

`docs/setup-supabase.md`: criar projeto, rodar a migração no SQL editor, em Auth → Email ativar OTP e trocar o template "Magic Link" para mostrar `{{ .Token }}`, desligar novos cadastros após criar a própria conta, copiar URL/anon key para `.env.local` e para as env vars da Vercel.

Login: campo e-mail → `supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } })` → campo código (6 dígitos, `inputMode="numeric"`, `autoComplete="one-time-code"`) → `supabase.auth.verifyOtp({ email, token, type: 'email' })` → navega para `/`. Erros: "Código inválido ou expirado."

- [ ] **Step 1: Teste** `Login.test.tsx` com `supabase.auth` mockado: digitar e-mail e enviar chama `signInWithOtp`; aparece o campo "Código"; digitar `123456` chama `verifyOtp` com `{ email, token: '123456', type: 'email' }`; falha mostra "Código inválido ou expirado.".
- [ ] **Step 2:** FAIL. **Step 3:** Implementar. **Step 4:** PASS.
- [ ] **Step 5 (manual, com o usuário):** seguir `docs/setup-supabase.md`, rodar a migração, fazer login real no notebook. Esperado: recebe o código, entra no app.
- [ ] **Step 6: Commit** `feat: schema supabase e login por código`.

### Task 9: Camada de dados com fila offline

**Files:**
- Create: `src/data/repo.ts`, `src/data/filaOffline.ts`, `src/data/hooks.ts`
- Modify: `src/main.tsx` (QueryClient + `PersistQueryClientProvider` com persister em IndexedDB)
- Test: `src/data/filaOffline.test.ts`, `src/data/repo.test.ts`

**Interfaces:**
- Produces:
  ```ts
  // repo.ts
  export function carregarTudo(): Promise<{ trilhas: Trilha[]; conclusoes: Conclusao[] }>
  export function importarTrilha(d: ImportV1): Promise<string>
  export function linhasParaTrilhas(trilhas: any[], unidades: any[], blocos: any[]): Trilha[] // snake_case → tipos
  // filaOffline.ts
  export type Acao =
    | { tipo: 'concluir'; blocoId: string; concluidoEm: string }
    | { tipo: 'desfazer'; blocoId: string }
    | { tipo: 'tentativa'; blocoId: string; acertos: number; total: number; feitoEm: string }
    | { tipo: 'prazo'; trilhaId: string; prazo: Dia | null }
    | { tipo: 'arquivar'; trilhaId: string; arquivada: boolean }
  export function criarFila(armazenamento: { get(): Promise<Acao[]>; set(a: Acao[]): Promise<void> }): {
    enfileirar(a: Acao): Promise<void>; pendentes(): Promise<Acao[]>
    processar(executar: (a: Acao) => Promise<void>): Promise<{ enviadas: number; restantes: number }> }
  export function executarAcao(a: Acao): Promise<void> // chamada Supabase correspondente
  // hooks.ts
  export function useDados(): { trilhas: Trilha[]; conclusoes: Conclusao[]; carregando: boolean }
  export function useAcao(): (a: Acao) => void // aplica otimista no cache, enfileira, tenta processar
  export function useImportar(): (d: ImportV1) => Promise<string>
  ```
- Regras: `processar` envia em ordem e para na primeira falha (as restantes ficam). `concluir` = upsert; `desfazer` = delete. A fila é processada ao iniciar, no evento `online` e após cada `useAcao`. Após processar com sucesso, invalidar `['dados']`. `useDados` usa `queryKey: ['dados']`, `staleTime` 30s, e reaplica as ações pendentes da fila sobre o resultado do servidor (para a conclusão offline não "sumir" num refetch).

- [ ] **Step 1: Testes**
  - fila: enfileirar 3 → `processar` com executor que falha na 2.ª → `{ enviadas: 1, restantes: 2 }` e `pendentes()` mantém a ordem 2, 3; nova chamada com executor ok → `restantes 0`.
  - fila: armazenamento em memória recriado (simula reload) mantém as ações.
  - `linhasParaTrilhas`: linhas soltas → trilha com unidades e blocos aninhados, campos camelCase, `quiz` preservado.
  - função pura `aplicarPendentes(dados, acoes)` (exportada de `hooks.ts`): `concluir` adiciona conclusão, `desfazer` remove, `prazo` altera a trilha.
- [ ] **Step 2:** FAIL. **Step 3:** Implementar. **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat(data): repositório, cache persistido e fila offline`.

### Task 10: Layout, Trilhas e Importar

**Files:**
- Create: `src/ui/Layout.tsx`, `src/ui/pages/Trilhas.tsx`, `src/ui/pages/Importar.tsx`, `src/ui/components/AnelProgresso.tsx`
- Test: `src/ui/pages/Importar.test.tsx`

**Interfaces:**
- Consumes: `useDados`, `useImportar`, `useAcao`, `parseImport`, `resumoImport`, `calcularRitmo`, `formatarRitmo`.
- Produces: `AnelProgresso({ feitos, total, tamanho? })`; Layout com navegação (Início, Trilhas, Progresso): barra inferior < 768px, lateral ≥ 768px.

Trilhas: cards com anel, `feitos/total`, frente, prazo e ritmo (ou "Prazo passou" / "Concluída"), cor da trilha; seção "Arquivadas" recolhida; botão "Importar matéria"; estado vazio "Nenhuma matéria ainda. Importe a primeira." com link.
Importar: textarea "Cole o JSON" + botão de arquivo (`accept=".json,application/json"`, lê como texto) → `parseImport` → lista de erros ou pré-visualização ("3 unidades · 11 blocos · ≈ 6h40 de estudo") → "Importar" → navega para `/trilhas/:id`. Sem conexão: botão desabilitado com "Importar precisa de internet."

- [ ] **Step 1: Teste** `Importar.test.tsx`: colar JSON inválido mostra a mensagem de erro do `parseImport`; colar o exemplo mostra "3 unidades · 11 blocos"; clicar "Importar" chama `useImportar` (mock) com os dados.
- [ ] **Step 2:** FAIL. **Step 3:** Implementar. **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat(ui): lista de trilhas e importação`.

### Task 11: Tela da Trilha (mapa de metrô, bloco, quiz)

**Files:**
- Create: `src/ui/pages/Trilha.tsx`, `src/ui/components/MapaMetro.tsx`, `src/ui/components/BlocoCard.tsx`, `src/ui/components/Quiz.tsx`, `src/ui/components/Markdown.tsx`
- Test: `src/ui/components/Quiz.test.tsx`, `src/ui/components/BlocoCard.test.tsx`

**Interfaces:**
- Consumes: `calcularRitmo`, `questoesDoBloco`, `useDados`, `useAcao`, `diaSP`.
- Produces: `Quiz({ questoes, onFinalizar(acertos, total) })`; `BlocoCard({ bloco, trilha, concluidoEm, aberto, onToggle })`.

Cabeçalho: anel, feitos/total, dias até a prova, tempo restante ("4h20"), ritmo formatado, `<input type="date">` do prazo (gera ação `prazo`; limpar = sem prazo), menu com Arquivar/Desarquivar. MapaMetro: linha vertical com paradas por unidade; parada concluída preenchida, próxima destacada e **aberta por padrão** (rola até ela ao abrir a tela), demais recolhidas. BlocoCard: título, duração, tags como chips, seções "O que você precisa saber", "Atividade no iPad", "Exercícios" e "Avisos" (só as que existem; Avisos com destaque de alerta), Quiz se houver questões, botão "Marcar como concluído" → depois "Concluído em 04/12" + "Desfazer".
Quiz: uma questão por vez; tocar numa alternativa trava a resposta, marca certa/errada e mostra a explicação; "Próxima"; ao final "4 de 5 certas" + "Refazer" e chama `onFinalizar` (vira ação `tentativa`).

- [ ] **Step 1: Testes**
  - Quiz: escolher a alternativa errada marca ela como errada, destaca a correta e mostra `explicacao`; depois de responder todas, mostra "1 de 2 certas" e chama `onFinalizar(1, 2)`.
  - BlocoCard: bloco sem `avisos`/`exercicios` não mostra essas seções; clicar "Marcar como concluído" dispara ação `concluir` com `blocoId`; com `concluidoEm` mostra "Concluído em 04/12" (data em SP).
- [ ] **Step 2:** FAIL. **Step 3:** Implementar. **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat(ui): trilha estilo mapa de metrô com blocos e quiz`.

### Task 12: Tela Início ("Estudar agora")

**Files:**
- Create: `src/ui/pages/Inicio.tsx`
- Test: `src/ui/pages/Inicio.test.tsx`

**Interfaces:**
- Consumes: `recomendar`, `blocoRetomada`, `calcularSequencia`, `calcularRitmo`, `formatarRitmo`, `useDados`, `hojeSP`.

Conteúdo, nesta ordem: sequência ("🔥 Sequência: 4 dias"; 0 → "Comece sua sequência hoje"); banner de retomada se `precisaRetomada` ("Faz N dias — que tal um bloco curto pra voltar?" + bloco de `blocoRetomada` da trilha do topo); prazos próximos (trilhas com prazo, até 3, por data: "Gestão de Pessoas · 12 dias · ≈ 1,5 bloco/dia"); seletor `[30] [60] [90+]` (padrão 60, lembra a última escolha em `localStorage`); lista `sugestao` (trilha, unidade, título, duração, botão "Abrir" → `/trilhas/:id` com o bloco aberto via `?bloco=<id>`); "outras opções": 2.ª e 3.ª trilhas do ranking com seus próximos blocos.
Estados vazios: sem trilhas → "Importe sua primeira matéria" + link; trilhas existem mas nada elegível → "Tudo em dia! Nenhum bloco pendente."

- [ ] **Step 1: Testes** (com `useDados` mockado e `hojeSP` fixo)
  - sem trilhas → texto "Importe sua primeira matéria".
  - todas concluídas → "Tudo em dia! Nenhum bloco pendente.".
  - última conclusão há 3 dias → "Faz 3 dias — que tal um bloco curto pra voltar?".
  - trocar seletor de 60 para 90 muda a quantidade de blocos sugeridos conforme `recomendar`.
- [ ] **Step 2:** FAIL. **Step 3:** Implementar. **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat(ui): tela estudar agora`.

### Task 13: Progresso

**Files:**
- Create: `src/ui/pages/Progresso.tsx`
- Test: `src/ui/pages/Progresso.test.tsx`

**Interfaces:**
- Consumes: `historicoDias`, `calcularSequencia`, `diaSP`, `useDados`.
- Produces: função pura `blocosPorSemana(c: Conclusao[], trilhas: Trilha[], hoje: Dia, semanas: number): { inicioSemana: Dia; porFrente: Record<Frente, number> }[]` (semana começa na segunda), exportada do próprio arquivo ou de `src/domain/sequencia.ts`.

Heatmap das últimas 12 semanas (colunas = semanas, linhas = dias; intensidade 0 / 1 / 2 / 3+ blocos; tooltip/rótulo acessível "04/12: 2 blocos"); barras empilhadas de blocos por semana por frente (8 semanas), uma cor por frente, com legenda.

- [ ] **Step 1: Testes** — `blocosPorSemana`: conclusões numa segunda e no domingo seguinte caem na mesma semana; conclusão de trilha `ingles` conta em `porFrente.ingles`. Tela: renderiza `aria-label` "04/12: 2 blocos" para o dia certo.
- [ ] **Step 2:** FAIL. **Step 3:** Implementar. **Step 4:** PASS.
- [ ] **Step 5: Commit** `feat(ui): tela de progresso`.

### Task 14: Prompt fixo de geração

**Files:**
- Create: `docs/prompt-gerar-trilha.md`
- Test: `src/domain/importacao.test.ts` (adicionar caso)

Conteúdo: derivado de `docs/prompt-teste-original.md`, mantendo contexto da rotina, regras de conteúdo (leitura completa dos PDFs, avisos de lacunas, blocos de 30–45 min, 3–4 por unidade, "O que você precisa saber" com negrito, atividade iPad aplicada à vida real/MADIA, tags, exercícios resolvidos em matérias de cálculo), mais: um bloco `tipo: "quiz"` no fim de cada unidade (4–5 questões no estilo Anhanguera, com explicação); unidade final "Reta final" com `revisao`, `simulado` (sem quiz próprio) e `vespera`. Saída: **somente** o JSON v1 (colar o schema da spec §7.2), entregue **como arquivo `.json` para download**, e depois 3 linhas: horas totais, ritmo até a prova, o que faltou nos PDFs. Placeholders: `[NOME DA MATÉRIA]`, `[DATA DA PROVA no formato AAAA-MM-DD]`, `[FRENTE: faculdade|kiwify|ingles|outro]`. Seção 2 — variante curta para cursos sem PDF (Kiwify/inglês): usuário cola a lista de módulos/aulas; sem prazo; mesma saída.
O app mostra um link "Como gerar o JSON" na tela Importar que abre este texto (importar o `.md` como string via `?raw` e renderizar com `Markdown`, com botão "Copiar prompt").

- [ ] **Step 1: Teste** — o bloco de exemplo JSON contido em `docs/prompt-gerar-trilha.md` (extraído entre as cercas ```` ```json ````) passa em `parseImport`.
- [ ] **Step 2:** FAIL. **Step 3:** Escrever o prompt e o link na tela Importar. **Step 4:** PASS.
- [ ] **Step 5: Commit** `docs: prompt fixo para gerar trilhas`.

### Task 15: PWA final e deploy

**Files:**
- Create: `public/icons/*` (192, 512, maskable 512, apple-touch 180), `vercel.json` (rewrite SPA `/(.*)` → `/index.html`), `README.md`
- Modify: `vite.config.ts` (cache do app shell; `navigateFallback: 'index.html'`)

- [ ] **Step 1:** `npm run build && npm run preview`; no Chrome, Lighthouse/aba Application: manifest válido, service worker ativo, app instalável. Desligar a rede em DevTools e recarregar: o app abre e mostra os dados em cache.
- [ ] **Step 2 (com o usuário):** deploy na Vercel com as env vars; instalar no iPad (Safari → Compartilhar → Adicionar à Tela de Início), fazer login com código, importar `examples/trilha-exemplo.json`, concluir um bloco, conferir no notebook.
- [ ] **Step 3:** `npm test` → tudo PASS; `npm run build` → sem erros de tipo.
- [ ] **Step 4: Commit** `chore: pwa final, ícones e deploy`.
