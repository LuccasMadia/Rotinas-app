# App de Rotina de Estudos — Design

Data: 2026-12-04
Status: rascunho para aprovação

## 1. Intenção e porquê

App pessoal (um usuário) para organizar os estudos de quem trabalha em escala 12x36 e
tem tempo irregular: nos plantões sobra 1–2h incertas; nas folgas há mais tempo, mas
disputado com trabalho extra e outras demandas.

Frentes de estudo atuais:
- Faculdade EAD (Anhanguera) — matérias com **prazos/provas**.
- Curso de programação (Kiwify) — sem prazo.
- Inglês para programadores (Kiwify) — sem prazo.

Problemas que o app resolve (nas palavras do usuário):
1. **Fica dias sem estudar e perde o ritmo.**
2. **Não sabe o que estudar com mais prioridade**, especialmente com os prazos da faculdade.

Modelo validado num teste no chat do Claude: em vez de cronograma diário ("X horas por
dia"), cada matéria vira uma **trilha de blocos** de 30–45 min que o usuário vai
preenchendo quando tem tempo. Estudo ativo: resumo enxuto + atividade de desenhar no iPad
(caderno digital) + quiz no estilo da prova.

Sucesso = o usuário abre o app em qualquer tempo livre, sabe na hora qual bloco fazer,
volta a estudar rápido depois de dias parado, e chega nas provas com a trilha fechada.

## 2. Objetivos

- Trilhas de blocos por matéria, agrupadas por unidade, importadas a partir de um JSON
  gerado no chat do Claude.
- Tela inicial "Estudar agora": próximo bloco recomendado, prazos próximos, sequência de dias.
- Cálculo de ritmo por trilha com prazo: blocos restantes, dias restantes, tempo restante,
  "≈ X blocos/dia para fechar a tempo" — recalculado automaticamente.
- Data de prova editável no app.
- Marcar bloco como concluído (com data), quiz interativo com correção e explicação.
- Alerta de perda de ritmo e sugestão de retomada curta.
- Progresso sincronizado entre iPad, celular e notebook (login).
- PWA instalável, funciona bem em iPad, celular e notebook; blocos já carregados
  acessíveis offline.
- Tudo em português, visual limpo.

## 3. Não-objetivos (v1)

- Gerar conteúdo dentro do app (upload de PDF + chamada à API da Anthropic). Fica para
  depois; o formato de importação já deve servir para isso no futuro.
- Integração automática com o AVA/Ampli da Anhanguera (não há API pública).
- Rotina geral (hábitos, trabalho, saúde) — o app começa só com estudos.
- Notificações push (web push no iOS exige PWA instalada e mais infraestrutura). v1 avisa
  dentro do app.
- Multiusuário, compartilhamento, papéis.
- Editor completo de blocos dentro do app.

## 4. Anti-objetivos (seria fracasso mesmo funcionando)

- Virar um cronograma rígido que quebra na primeira semana de plantão corrida.
- Tom de culpa/punição ao perder dias (a sequência é para facilitar a volta, não para cobrar).
- Exigir mais tempo de configuração/manutenção do que de estudo.
- Funcionar só num aparelho.

## 5. Restrições

- Um único usuário, plano gratuito dos serviços (Supabase free, Vercel hobby).
- Sem custo extra de IA: o conteúdo é gerado pela assinatura do Claude do usuário.
- Uso principal: iPad (Safari, PWA na tela inicial) e notebook; celular secundário.
- Fuso horário para "dia": America/Sao_Paulo.

## 6. Abordagens consideradas

**Geração de conteúdo**
- A) App gera a trilha a partir dos PDFs via API da Anthropic — mais prático, mas custo
  por matéria, chave de API e servidor processando PDFs.
- **B) (escolhida pelo usuário)** Usuário gera no chat do Claude com um prompt fixo que
  devolve JSON; importa no app (colar texto ou enviar arquivo). Sem custo extra, app mais
  simples, evolui para A sem refazer o modelo.

**Stack**
- **1) (escolhida pelo usuário)** React + Vite + TypeScript como PWA, Supabase (auth por
  código no e-mail + Postgres), deploy na Vercel. Relacional facilita consultas de
  acompanhamento; stack relevante para o portfólio do usuário. Offline precisa de
  trabalho manual (aceitável para um usuário).
- 2) React + Vite + Firebase/Firestore — offline pronto, mas NoSQL dificulta consultas
  de acompanhamento; mais preso ao Google.
- 3) Next.js + Supabase — servidor sem utilidade aqui; complexidade extra.
- Descartado: só armazenamento local (não sincroniza entre aparelhos).

## 7. Design

### 7.1 Conceitos

- **Trilha**: uma matéria/curso. Campos: título, frente (`faculdade | kiwify | ingles |
  outro`), prazo opcional (data da prova ou data-alvo), cor, arquivada. Um único prazo
  por trilha basta: na faculdade, cada matéria tem só a data da prova (confirmado pelo
  usuário).
- **Unidade**: agrupamento ordenado de blocos dentro da trilha.
- **Bloco**: unidade de estudo de 30–45 min. Tipos: `conteudo`, `quiz`, `revisao`,
  `simulado`, `vespera`. Cada unidade termina com um bloco `quiz` (4–5 questões, ~10 min),
  que conta no progresso como qualquer bloco. *(decisão do Claude)* Campos de conteúdo em Markdown:
  - `saber` — "O que você precisa saber" (termos em **negrito**).
  - `atividade` — "Atividade no iPad".
  - `avisos` — opcional, lacunas/erros do PDF ou conteúdo que não veio do PDF.
  - `tags` — subconjunto de `Ler | iPad | Praticar`.
  - `exercicios` — opcional, para matérias com cálculo: enunciado, resolução passo a passo
    e/ou gabarito (Markdown).
  - `quiz` — opcional, lista de questões de múltipla escolha.
- **Questão**: enunciado, 4–5 alternativas, índice da correta, explicação curta.
- **Conclusão**: bloco + data/hora em que foi concluído.
- **Tentativa de quiz**: bloco + acertos/total + data.

### 7.2 Formato de importação (JSON v1)

```json
{
  "versao": 1,
  "trilha": {
    "titulo": "Gestão de Pessoas",
    "frente": "faculdade",
    "prazo": "2027-02-15",
    "unidades": [
      {
        "titulo": "Unidade 1 — Fundamentos",
        "blocos": [
          {
            "titulo": "Evolução da gestão de pessoas",
            "tipo": "conteudo",
            "duracao_min": 40,
            "tags": ["Ler", "iPad"],
            "saber": "Markdown…",
            "atividade": "Markdown…",
            "avisos": "Markdown… (opcional)",
            "exercicios": "Markdown… (opcional)",
            "quiz": [
              {
                "enunciado": "…",
                "alternativas": ["…", "…", "…", "…"],
                "correta": 2,
                "explicacao": "…"
              }
            ]
          }
        ]
      }
    ]
  }
}
```

- Cada unidade termina com um bloco `tipo: "quiz"` contendo o quiz da unidade
  (`saber`/`atividade` podem ser vazios nesse tipo).
- Blocos de revisão/simulado/véspera ficam numa unidade final (ex.: "Reta final").
- Bloco `simulado` sem `quiz` próprio: o app monta o simulado juntando todas as questões
  da trilha, embaralhadas (questões e alternativas).
- Validação com schema (zod). Erros mostrados em português, apontando o caminho do campo
  (ex.: "unidade 2, bloco 3: falta `saber`").
- Pré-visualização antes de confirmar (n.º de unidades, blocos, horas totais).
- **Importação em partes** *(decisão do Claude)*: uma resposta do chat pode não caber a
  matéria inteira. O prompt fixo pede **uma unidade por resposta** ("continue" gera a
  próxima). A tela de importação permite: criar trilha nova (primeira parte, com os dados
  da trilha) ou **adicionar unidades a uma trilha existente** (partes seguintes, só o array
  `unidades`). O JSON aceita os dois formatos: `{versao, trilha:{…}}` ou
  `{versao, unidades:[…]}`. Novas unidades entram no fim, mas antes da unidade "Reta final"
  se ela já existir. Substituir/editar unidades já importadas fica fora da v1.

O repositório inclui o **prompt fixo** (`docs/prompt-gerar-trilha.md`), derivado do
prompt de teste do usuário (guardado na íntegra em `docs/prompt-teste-original.md`), trocando a saída "painel HTML" por "somente o JSON v1 acima",
com placeholders para matéria, prazo e frente. Uma variante curta serve para cursos sem
PDF (Kiwify/inglês), a partir da lista de módulos/aulas colada pelo usuário.

### 7.3 Regras

**Ritmo (por trilha com prazo)**
- `dias_restantes` = dias de calendário de hoje (inclusive) até o dia anterior ao prazo;
  mínimo 1.
- `blocos_restantes` = blocos não concluídos.
- `tempo_restante` = soma de `duracao_min` dos não concluídos.
- `ritmo` = `blocos_restantes / dias_restantes`, exibido como "≈ 1,5 bloco/dia".
- Prazo vencido com blocos pendentes → estado "prazo passou" (sem ritmo; sugere editar data
  ou arquivar).

**Próximo bloco de cada trilha**: primeiro bloco não concluído na ordem (unidade, bloco).
O usuário pode abrir e concluir qualquer bloco fora de ordem.

**Recomendação "Estudar agora"** (entre trilhas ativas) *(decisão do Claude)*
1. **Modo apertado**: se alguma trilha com prazo tem `ritmo` > 0,5 bloco/dia, as trilhas
   com prazo vêm sempre antes, ordenadas por `ritmo` decrescente; empate → prazo mais
   próximo. Trilhas sem prazo vêm depois, por tempo parado.
2. **Modo folgado**: caso contrário, todas as trilhas ativas são ordenadas por **tempo
   parado** (dias desde a última conclusão; nunca estudada = mais parada). Empate → trilha
   com prazo primeiro.
3. Seletor de tempo disponível (30 / 60 / 90+ min): sugere blocos **consecutivos da trilha
   do topo** (continuidade ajuda o estudo), somando `duracao_min` até caber; só passa para
   a próxima trilha do ranking se a do topo acabar.
- Exibe também a 2.ª e 3.ª opções, para o usuário trocar com um toque.

**Sequência e retomada**
- Um dia conta como "estudado" se houve ≥1 bloco concluído naquele dia (fuso São Paulo).
- Sequência = dias consecutivos estudados até hoje (ou até ontem, se hoje ainda não estudou).
- Se ≥2 dias sem estudar: banner de retomada na tela inicial, tom gentil
  ("Faz 3 dias — que tal um bloco curto pra voltar?"), sugerindo o bloco pendente de menor
  duração da trilha recomendada.
- Histórico simples: grade de dias estudados nas últimas semanas (estilo heatmap) e blocos
  por semana por frente.

### 7.4 Telas

1. **Login** — e-mail → **código de 6 dígitos** enviado por e-mail (Supabase email OTP),
   digitado no próprio app. *(decisão do Claude: no iPad, um link mágico abriria no Safari
   e não na PWA instalada, que tem armazenamento separado.)* Sessão persistente.
2. **Início / Estudar agora**
   ```
   ┌ Estudar agora ──────────────────────┐
   │ 🔥 Sequência: 4 dias                 │
   │ Prazos: Gestão de Pessoas · 12 dias  │
   │         ≈ 1,5 bloco/dia              │
   │ Tenho [30] [60] [90+] min            │
   │ → Unid. 2 · Bloco 3 (40 min)  [Abrir]│
   │   outras: Inglês M4 · Prog. M7       │
   └──────────────────────────────────────┘
   ```
3. **Trilhas** — lista com anel de progresso, feitos/total, prazo e ritmo; botão Importar.
4. **Trilha** — cabeçalho (anel, feitos/total, dias até a prova, tempo restante, ritmo,
   data editável) + trilha vertical estilo mapa de metrô; cada parada é um bloco expansível;
   o próximo bloco aparece destacado e aberto.
5. **Bloco** (expandido na trilha) — seções Saber / Atividade no iPad / Exercícios / Avisos,
   tags, quiz interativo (responde, corrige, mostra explicação), "Marcar como concluído"
   (mostra a data depois; permite desfazer).
6. **Importar** — colar JSON ou escolher arquivo → validação → pré-visualização → confirmar.
7. **Progresso** — heatmap de dias, blocos por semana por frente.

Layout responsivo: iPad (paisagem/retrato) e notebook com lista + conteúdo; celular em
coluna única com navegação inferior. Alvos de toque ≥44px. Tema claro/escuro seguindo o
sistema.

### 7.5 Dados e sincronização

Supabase Postgres, todas as tabelas com `user_id` e Row Level Security (`user_id =
auth.uid()`):

- `trilhas(id, user_id, titulo, frente, prazo date null, cor, arquivada, criada_em)`
- `unidades(id, trilha_id, user_id, ordem, titulo)`
- `blocos(id, unidade_id, trilha_id, user_id, ordem, titulo, tipo, duracao_min, tags
  text[], saber, atividade, avisos, exercicios, quiz jsonb)`
- `conclusoes(bloco_id pk, user_id, concluido_em timestamptz)`
- `tentativas_quiz(id, bloco_id, user_id, acertos, total, feito_em)`

Importação grava trilha+unidades+blocos numa única transação (função RPC no Postgres).

Offline: cache local dos dados (IndexedDB) para abrir e estudar sem internet; ações de
escrita (concluir, desfazer, tentativa de quiz, editar prazo) entram numa fila local e são
enviadas quando a conexão volta. Conflitos: último a escrever vence (um usuário só).
Importar exige conexão.

PWA: manifest, ícones, service worker (vite-plugin-pwa) com cache do app shell.

### 7.6 Qualidade

- Lógica pura (ritmo, recomendação, sequência, validação de import, montagem de simulado)
  em módulos sem dependência de UI, com testes unitários (Vitest).
- Teste de importação com um JSON de exemplo realista incluído no repositório.

## 8. Deixado para quem constrói

- Biblioteca de UI/estilo (ex.: Tailwind), roteamento, gerenciamento de estado/cache
  (ex.: TanStack Query com persistência), renderização de Markdown.
- Estrutura de pastas, nomes de componentes, migrações SQL.
- Paleta de cores das trilhas, ícones do PWA, visual do mapa de metrô.
- Detalhes da fila offline, desde que respeitem 7.5.
- Texto exato do prompt fixo, desde que gere o JSON v1 e mantenha os requisitos de conteúdo
  do teste do usuário (resumo enxuto, atividade iPad aplicada à vida real, avisos de lacunas,
  quiz por unidade no estilo Anhanguera, exercícios resolvidos em matérias de cálculo,
  revisão/simulado/véspera no fim).
