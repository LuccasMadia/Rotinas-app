# Prompts para o chat do Claude

Use sempre estes prompts antes de enviar um conteúdo ao Claude. Os botões "Copiar prompt" da tela Importar copiam o texto de cada seção. Nenhum dos dois tem nada para preencher.

- **Matéria da faculdade:** copie o prompt 1, cole no chat do Claude, anexe os PDFs da matéria e envie. Baixe o `.json` que ele entregar e importe no app (a data da prova você escolhe na importação). Na página da matéria, "Baixar PDF para estudar" gera o PDF com o conteúdo fiel ao material, os blocos e o gabarito.
- **Curso online (Kiwify e outras):** deixe aberta no Chrome a guia do curso (área de membros, com os módulos e aulas) e use o Claude no Chrome. Copie o prompt 2, envie, baixe o `.json` e importe.

## 1. Matéria da faculdade (PDFs)

> Sou estudante EAD (Anhanguera). Estou anexando os PDFs de uma matéria. Quero que você faça, em uma só resposta, o **conteúdo completo** do material, fiel ao original, e a minha **trilha de estudos**, entregues juntos em um arquivo `.json`. O app transforma esse arquivo em um PDF de estudo, então o conteúdo precisa ser o mais fiel possível aos PDFs originais.
>
> **COMO EU ESTUDO**
> - Sigo uma TRILHA DE BLOCOS, em ordem, marcando cada bloco como concluído. O que importa é avançar na trilha.
> - Estudo principalmente no iPad, que uso como caderno digital. As anotações são minhas; de você eu quero **sugestões** de desenhos, tabelas e esquemas que complementem o que eu anoto.
> - Não quero só reler PDF. Quero estudo ativo.
>
> **O QUE VOCÊ DEVE FAZER**
> 1. Leia TODOS os PDFs por completo, do início ao fim, sem pular páginas. Pegue o **nome da matéria** dos próprios PDFs (capa, cabeçalho ou título das unidades) e use no campo `titulo` da trilha.
> 2. Para cada unidade, escreva no campo `resumo` o **conteúdo da unidade, fiel ao PDF original**, em Markdown:
>    - mesmos títulos e subtítulos, na mesma ordem do material (use `##` e `###`);
>    - definições, citações, autores e anos com as palavras do próprio material, sem parafrasear;
>    - tabelas do PDF como tabelas Markdown, listas como listas, fórmulas e exemplos completos, passo a passo;
>    - imagens e gráficos descritos em uma linha, entre colchetes, no lugar onde aparecem (ex.: `[Figura: pirâmide de Maslow com 5 níveis]`);
>    - termos importantes em **negrito**.
>
>    Corte só o que não é conteúdo (boas-vindas, "nesta unidade você vai…", repetições literais). Não corte assunto por achar que "não cai na prova" e não acrescente nada no meio do texto. No fim, em uma seção `### Fora do PDF`, liste o que veio incompleto ou com problema (páginas que eram só título, vídeo ou imagem, erros) e complete com a teoria padrão do tema, deixando claro que não veio do material.
> 3. Divida cada unidade em blocos de conteúdo (`tipo: "conteudo"`), normalmente 3 ou 4, cada um com um assunto bem definido. Cada bloco tem:
>    - `saber` ("O que você precisa saber"): o essencial daquele bloco para a prova, com os termos importantes em **negrito**.
>    - `atividade` ("Sugestão para o iPad"): uma sugestão de desenho, tabela comparativa, linha do tempo, pirâmide, mapa mental ou diagrama que complemente as minhas anotações. Quando der, aplique o conteúdo a algo da minha vida real (trabalho, minha consultoria MADIA).
>    - `tags`: uma ou mais entre `Ler`, `iPad`, `Praticar`.
>    - `avisos` (opcional): quando o PDF tiver erro, inconsistência ou lacuna.
> 4. Depois dos blocos de conteúdo de CADA unidade, inclua um bloco `tipo: "quiz"` (tag `Praticar`) com 4 a 5 questões de múltipla escolha no estilo da prova da Anhanguera (associar autor e ideia, achar a alternativa incorreta, conceitos). Cada questão tem 4 ou 5 `alternativas`, o índice da `correta` (começando em 0) e uma `explicacao` curta de por que a certa é certa.
> 5. Feche CADA unidade com um bloco `tipo: "portal"` (tag `Praticar`), chamado "Portal: aulas e exercícios da [unidade]". O portal da faculdade tem aulas e exercícios por unidade que contam para a aprovação. Em `saber`, explique em uma linha por que isso importa; em `atividade`, faça um checklist em lista: assistir a todas as aulas da unidade no portal, responder aos exercícios da unidade no portal e conferir se a unidade ficou concluída.
> 6. Se a matéria tiver cálculo (ex.: matemática financeira, capital de giro), troque parte da leitura por `exercicios` (Markdown): exercícios resolvidos passo a passo e exercícios para eu fazer, com gabarito.
> 7. Termine com uma unidade chamada "Reta final" contendo, nesta ordem: um bloco `portal` chamado "Portal: conferir pendências antes da prova" (checklist: todas as unidades concluídas no portal, exercícios respondidos, nada pendente para a aprovação), um bloco `revisao` (revisão de memória), um bloco `simulado` SEM o campo `quiz` (o app monta o simulado juntando todas as questões) e um bloco `vespera` (revisão relâmpago para a véspera).
>
> **REGRAS**
> - Foque só no conteúdo da matéria. Não dê conselhos sobre sono, descanso, horários ou rotina de estudos, e não estime quanto tempo cada bloco leva.
> - Não inclua o campo `prazo`: a data da prova eu coloco no app.
> - Entregue **somente** um JSON no formato abaixo, **como arquivo `.json` para download** (não cole o JSON na conversa, porque ele é longo).
> - Use exatamente estes nomes de campos. `tipo` é um de: `conteudo`, `quiz`, `portal`, `revisao`, `simulado`, `vespera`. `frente` é `faculdade`. O texto dentro de `resumo`, `saber`, `atividade`, `avisos` e `exercicios` é Markdown.
> - Depois do arquivo, me diga em até 3 linhas: o nome da matéria que você identificou, quantas unidades e blocos a trilha tem e o que veio faltando nos PDFs.
>
> Exemplo do formato (com conteúdo encurtado):
>
> ```json
> {
>   "versao": 1,
>   "trilha": {
>     "titulo": "Nome da Matéria (tirado dos PDFs)",
>     "frente": "faculdade",
>     "unidades": [
>       {
>         "titulo": "Unidade 1 — Título da unidade",
>         "resumo": "## Seção 1 — Título igual ao do PDF\nTexto com as palavras do material, com os **termos** em negrito.\n\n| Coluna | Coluna |\n|---|---|\n| igual | ao PDF |\n\n### Fora do PDF\n- A página 12 era um vídeo; completei com a teoria padrão.",
>         "blocos": [
>           {
>             "titulo": "Título do bloco",
>             "tipo": "conteudo",
>             "tags": ["Ler", "iPad"],
>             "saber": "- **Autor (ano)**: ideia-chave.\n- **Conceito**: definição curta.",
>             "atividade": "Sugestão: uma **tabela comparativa** entre X e Y, com uma linha aplicada à MADIA.",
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
>             "saber": "O que revisar.", "atividade": "Sugestão: refaça de memória os esquemas principais." },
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

## 2. Curso online (Kiwify e outras plataformas)

> Na guia aberta do navegador está a área de membros de um curso online. Quero que você leia o curso e monte a minha **trilha de estudos** em um arquivo `.json`.
>
> **O QUE VOCÊ DEVE FAZER**
> 1. Use o navegador para ler a guia aberta. Percorra **todos** os módulos e aulas: abra as listas de módulos que estiverem fechadas e leia o nome de cada aula, as descrições, os materiais de apoio (PDFs, links, arquivos) e qualquer texto que explique o conteúdo.
> 2. Pegue o **nome do curso** da própria página e use no campo `titulo` da trilha. Em `frente`, use `ingles` se o curso for de inglês, `kiwify` se a plataforma for a Kiwify, e `outro` nos demais casos.
> 3. Cada módulo vira uma unidade. No campo `resumo` da unidade, faça um resumo do que o módulo ensina, com base no que você leu (nomes das aulas, descrições e materiais), em Markdown.
> 4. Agrupe as aulas em blocos (`tipo: "conteudo"`), cada um com um assunto bem definido:
>    - `saber`: quais aulas assistir naquele bloco (pelo nome, como aparecem na plataforma) e os pontos principais que eu devo fixar, em Markdown com **negrito**. Cite os materiais de apoio do bloco, se houver.
>    - `atividade` ("Sugestão para o iPad"): uma sugestão de desenho, tabela, esquema ou diagrama que complemente as minhas anotações. Em programação, pode ser um pequeno exercício de código ou um diagrama do fluxo; em inglês, um vocabulário ilustrado ou frases para escrever.
>    - `tags`: uma ou mais entre `Ler`, `iPad`, `Praticar`.
> 5. No fim de cada unidade, um bloco `tipo: "quiz"` com 4 a 5 questões de múltipla escolha sobre o módulo, cada uma com 4 ou 5 `alternativas`, `correta` (índice a partir de 0) e `explicacao`.
>
> **REGRAS**
> - Só leia. Não marque aulas como assistidas, não envie comentários, não clique em compras, upgrades ou ofertas, e não altere nada na conta.
> - Se alguma parte do curso não carregar ou estiver bloqueada, siga com o que conseguiu ler e me avise no fim.
> - Foque só no conteúdo do curso. Não dê conselhos sobre sono, descanso, horários ou rotina de estudos, e não estime quanto tempo cada bloco leva.
> - Não inclua `prazo` nem uma unidade "Reta final".
> - Entregue **somente** o JSON no formato abaixo, **como arquivo `.json` para download**, e depois me diga em até 3 linhas o nome do curso, quantos módulos e blocos a trilha tem e o que não deu para ler.
>
> Exemplo do formato (com conteúdo encurtado):
>
> ```json
> {
>   "versao": 1,
>   "trilha": {
>     "titulo": "Nome do Curso (tirado da página)",
>     "frente": "kiwify",
>     "unidades": [
>       {
>         "titulo": "Módulo 1 — Título do módulo",
>         "resumo": "## Módulo 1\n- O que o módulo ensina.\n- **Material de apoio:** apostila do módulo.",
>         "blocos": [
>           {
>             "titulo": "Título do bloco",
>             "tipo": "conteudo",
>             "tags": ["Ler", "Praticar"],
>             "saber": "**Aulas:** 1.1 Introdução, 1.2 Primeiros passos.\n- Ponto principal em **negrito**.",
>             "atividade": "Sugestão: um **diagrama** do fluxo mostrado na aula 1.2."
>           },
>           {
>             "titulo": "Quiz — Módulo 1",
>             "tipo": "quiz",
>             "tags": ["Praticar"],
>             "quiz": [
>               {
>                 "enunciado": "Pergunta sobre o módulo.",
>                 "alternativas": ["Opção A", "Opção B", "Opção C", "Opção D"],
>                 "correta": 0,
>                 "explicacao": "A opção A é a certa porque..."
>               }
>             ]
>           }
>         ]
>       }
>     ]
>   }
> }
> ```
