# Prompts para o chat do Claude

Use sempre estes prompts antes de enviar um conteúdo ao Claude. Os botões "Copiar prompt" da tela Importar copiam o texto de cada seção.

Matéria da faculdade (com PDFs), em duas etapas na **mesma conversa**:
1. Copie o prompt 1, troque o que está entre colchetes, anexe os PDFs e envie. Leia o resumo e peça ajustes, se precisar.
2. Copie o prompt 2 e envie na mesma conversa. Baixe o arquivo `.json` e importe no app.

Curso sem PDF (Kiwify, inglês): use só o prompt 3.

## 1. Resumo completo dos PDFs

> Sou estudante EAD (Anhanguera) da matéria **[NOME DA MATÉRIA]**. Estou anexando os PDFs das unidades. Antes de montar qualquer plano de estudos, quero um **resumo completo** do material.
>
> **O QUE VOCÊ DEVE FAZER**
> 1. Leia TODOS os PDFs por completo, do início ao fim, sem pular páginas.
> 2. Faça um resumo **por unidade**, na ordem do material, cobrindo todo o conteúdo: autores + ano + ideia-chave, conceitos e definições, siglas, listas, classificações, comparações, fórmulas e exemplos. Termos importantes em **negrito**.
> 3. Não corte assunto por achar que "não cai na prova": este resumo é a base de tudo o que vem depois.
> 4. No fim de cada unidade, liste o que veio incompleto ou com problema no PDF (páginas que eram só título, vídeo ou imagem, erros, inconsistências) e complete com a teoria padrão do tema, deixando claro o que não veio do PDF.
> 5. Use Markdown com títulos (`## Unidade 1 — ...`) e listas.
>
> **REGRAS**
> - Foque só no conteúdo da matéria. Não dê conselhos sobre sono, descanso, horários ou rotina de estudos, e não estime quanto tempo vou levar.
> - Ainda não monte a trilha nem gere JSON. Espere o meu próximo pedido.

## 2. Montar a trilha a partir do resumo

> Agora monte a minha **trilha de estudos** da matéria **[NOME DA MATÉRIA]**, com prova em **[DATA DA PROVA no formato AAAA-MM-DD]**. Frente: **faculdade**. Use o resumo completo que você fez acima como base (e os PDFs, se precisar conferir algo).
>
> **COMO EU ESTUDO**
> - Sigo uma TRILHA DE BLOCOS, em ordem, marcando cada bloco como concluído. O que importa é avançar na trilha.
> - Estudo principalmente no iPad, que uso como caderno digital. Gosto de aprender desenhando: esquemas, tabelas, mapas mentais.
> - Não quero só reler PDF. Quero estudo ativo.
>
> **O QUE VOCÊ DEVE FAZER**
> 1. Em cada unidade, coloque no campo `resumo` o resumo completo daquela unidade que você fez antes (Markdown), sem encurtar.
> 2. Divida cada unidade em blocos de conteúdo (`tipo: "conteudo"`), normalmente 3 ou 4 por unidade, cada um com um assunto bem definido.
> 3. Cada bloco de conteúdo deve ter:
>    - `saber` ("O que você precisa saber"): o essencial daquele bloco para a prova (autores + ano + ideia-chave, conceitos, siglas, listas e comparações), com os termos importantes em **negrito**.
>    - `atividade` ("Atividade no iPad"): uma tarefa concreta de desenhar ou anotar (linha do tempo, tabela comparativa, pirâmide, mapa mental, diagrama). Quando der, aplique o conteúdo a algo da minha vida real (trabalho, minha consultoria MADIA).
>    - `tags`: uma ou mais entre `Ler`, `iPad`, `Praticar`.
>    - `avisos` (opcional): quando o PDF tiver erro, inconsistência ou lacuna.
> 4. Depois dos blocos de conteúdo de CADA unidade, inclua um bloco `tipo: "quiz"` (tag `Praticar`) com 4 a 5 questões de múltipla escolha no estilo da prova da Anhanguera (associar autor e ideia, achar a alternativa incorreta, conceitos). Cada questão tem 4 ou 5 `alternativas`, o índice da `correta` (começando em 0) e uma `explicacao` curta de por que a certa é certa.
> 5. Feche CADA unidade com um bloco `tipo: "portal"` (tag `Praticar`), chamado "Portal: aulas e exercícios da [unidade]". O portal da faculdade tem aulas e exercícios por unidade que contam para a aprovação. Em `saber`, explique em uma linha por que isso importa; em `atividade`, faça um checklist em lista: assistir a todas as aulas da unidade no portal, responder aos exercícios da unidade no portal e conferir se a unidade ficou concluída.
> 6. Se a matéria tiver cálculo (ex.: matemática financeira, capital de giro), troque parte da leitura por `exercicios` (Markdown): exercícios resolvidos passo a passo e exercícios para eu fazer, com gabarito.
> 7. Termine com uma unidade chamada "Reta final" contendo, nesta ordem: um bloco `portal` chamado "Portal: conferir pendências antes da prova" (checklist: todas as unidades concluídas no portal, exercícios respondidos, nada pendente para a aprovação), um bloco `revisao` (revisão de memória), um bloco `simulado` SEM o campo `quiz` (o app monta o simulado juntando todas as questões) e um bloco `vespera` (revisão relâmpago para a véspera).
>
> **REGRAS**
> - Não dê conselhos sobre sono, descanso, horários ou rotina de estudos, e não estime quanto tempo cada bloco leva.
> - Entregue **somente** um JSON no formato abaixo, **como arquivo `.json` para download** (não cole o JSON na conversa, porque ele é longo).
> - Use exatamente estes nomes de campos. `tipo` é um de: `conteudo`, `quiz`, `portal`, `revisao`, `simulado`, `vespera`. `frente` é um de: `faculdade`, `kiwify`, `ingles`, `outro`. O texto dentro de `resumo`, `saber`, `atividade`, `avisos` e `exercicios` é Markdown.
> - Depois do arquivo, me diga em até 3 linhas quantas unidades e blocos a trilha tem e o que veio faltando nos PDFs.
>
> Exemplo do formato (com conteúdo encurtado):
>
> ```json
> {
>   "versao": 1,
>   "trilha": {
>     "titulo": "Nome da Matéria",
>     "frente": "faculdade",
>     "prazo": "2027-02-15",
>     "unidades": [
>       {
>         "titulo": "Unidade 1 — Título da unidade",
>         "resumo": "## Unidade 1 — Título\n- **Autor (ano)**: ideia-chave.\n- **Conceito**: definição.",
>         "blocos": [
>           {
>             "titulo": "Título do bloco",
>             "tipo": "conteudo",
>             "tags": ["Ler", "iPad"],
>             "saber": "- **Autor (ano)**: ideia-chave.\n- **Conceito**: definição curta.",
>             "atividade": "Desenhe uma **tabela comparativa** entre X e Y e aplique à MADIA.",
>             "avisos": "A página 12 era um vídeo; completei com a teoria padrão."
>           },
>           {
>             "titulo": "Quiz — Unidade 1",
>             "tipo": "quiz",
>             "tags": ["Praticar"],
>             "quiz": [
>               {
>                 "enunciado": "Assinale a alternativa INCORRETA sobre X.",
>                 "alternativas": ["Opção A", "Opção B", "Opção C", "Opção D"],
>                 "correta": 2,
>                 "explicacao": "A opção C está incorreta porque..."
>               }
>             ]
>           },
>           {
>             "titulo": "Portal: aulas e exercícios da Unidade 1",
>             "tipo": "portal",
>             "tags": ["Praticar"],
>             "saber": "Os exercícios e as aulas do portal contam para a aprovação.",
>             "atividade": "- Assistir a todas as aulas da unidade no portal\n- Responder aos exercícios da unidade no portal\n- Conferir se a unidade ficou concluída"
>           }
>         ]
>       },
>       {
>         "titulo": "Reta final",
>         "blocos": [
>           { "titulo": "Portal: conferir pendências antes da prova", "tipo": "portal", "tags": ["Praticar"],
>             "saber": "Tudo do portal precisa estar feito para a aprovação.", "atividade": "- Todas as unidades concluídas no portal\n- Exercícios respondidos" },
>           { "titulo": "Revisão de memória", "tipo": "revisao", "tags": ["iPad"],
>             "saber": "O que revisar.", "atividade": "Refaça de memória os esquemas principais." },
>           { "titulo": "Simulado misto", "tipo": "simulado", "tags": ["Praticar"],
>             "saber": "Todas as questões, embaralhadas.", "atividade": "Anote o que errou." },
>           { "titulo": "Revisão relâmpago (véspera)", "tipo": "vespera", "tags": ["Ler"],
>             "saber": "- Pontos que mais caem.", "atividade": "Leia em voz alta." }
>         ]
>       }
>     ]
>   }
> }
> ```

## 3. Curso sem PDF (Kiwify, inglês)

> Quero uma trilha de estudos para o curso **[NOME DO CURSO]**. Frente: **[kiwify ou ingles]**. Não tem prazo. Abaixo está a lista de módulos e aulas do curso (com a descrição de cada uma, quando houver):
>
> **[COLE AQUI A LISTA DE MÓDULOS E AULAS]**
>
> Sigo uma trilha de blocos, em ordem, estudo principalmente no iPad e gosto de estudo ativo (desenhar, praticar, aplicar no meu trabalho e na minha consultoria MADIA).
>
> Monte a trilha assim:
> - Cada módulo vira uma unidade. No campo `resumo` da unidade, faça um resumo do que o módulo ensina (Markdown).
> - Agrupe as aulas em blocos (`tipo: "conteudo"`), cada um com um assunto bem definido.
> - `saber`: quais aulas assistir naquele bloco e os pontos principais que eu devo fixar, em Markdown com **negrito**.
> - `atividade`: uma prática concreta. Em programação: um exercício de código pequeno ou um diagrama. Em inglês: escrever frases, gravar áudio, montar um vocabulário ilustrado.
> - No fim de cada unidade, um bloco `tipo: "quiz"` com 4 a 5 questões de múltipla escolha, cada uma com 4 ou 5 alternativas, `correta` (índice a partir de 0) e `explicacao`.
> - Não inclua `prazo` nem a unidade "Reta final".
> - Não dê conselhos sobre sono, descanso, horários ou rotina de estudos, e não estime quanto tempo cada bloco leva.
>
> Entregue **somente** o JSON, **como arquivo `.json` para download**, com `"frente": "[kiwify ou ingles]"` e sem `prazo`.
>
> Exemplo do formato (com conteúdo encurtado; para curso, use a sua frente, sem `prazo` e sem a unidade "Reta final"):
>
> ```json
> {
>   "versao": 1,
>   "trilha": {
>     "titulo": "Nome da Matéria",
>     "frente": "faculdade",
>     "prazo": "2027-02-15",
>     "unidades": [
>       {
>         "titulo": "Unidade 1 — Título da unidade",
>         "resumo": "## Unidade 1 — Título\n- **Autor (ano)**: ideia-chave.\n- **Conceito**: definição.",
>         "blocos": [
>           {
>             "titulo": "Título do bloco",
>             "tipo": "conteudo",
>             "tags": ["Ler", "iPad"],
>             "saber": "- **Autor (ano)**: ideia-chave.\n- **Conceito**: definição curta.",
>             "atividade": "Desenhe uma **tabela comparativa** entre X e Y e aplique à MADIA.",
>             "avisos": "A página 12 era um vídeo; completei com a teoria padrão."
>           },
>           {
>             "titulo": "Quiz — Unidade 1",
>             "tipo": "quiz",
>             "tags": ["Praticar"],
>             "quiz": [
>               {
>                 "enunciado": "Assinale a alternativa INCORRETA sobre X.",
>                 "alternativas": ["Opção A", "Opção B", "Opção C", "Opção D"],
>                 "correta": 2,
>                 "explicacao": "A opção C está incorreta porque..."
>               }
>             ]
>           }
>         ]
>       },
>       {
>         "titulo": "Reta final",
>         "blocos": [
>           { "titulo": "Revisão de memória", "tipo": "revisao", "tags": ["iPad"],
>             "saber": "O que revisar.", "atividade": "Refaça de memória os esquemas principais." },
>           { "titulo": "Simulado misto", "tipo": "simulado", "tags": ["Praticar"],
>             "saber": "Todas as questões, embaralhadas.", "atividade": "Anote o que errou." },
>           { "titulo": "Revisão relâmpago (véspera)", "tipo": "vespera", "tags": ["Ler"],
>             "saber": "- Pontos que mais caem.", "atividade": "Leia em voz alta." }
>         ]
>       }
>     ]
>   }
> }
> ```
