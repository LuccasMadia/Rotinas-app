# Prompt para gerar uma trilha

Copie o prompt da seção que serve para a sua matéria, troque o que está entre colchetes, anexe os PDFs (ou cole a lista de aulas) e envie no chat do Claude. Baixe o arquivo `.json` que ele entregar e importe no app.

## 1. Matéria da faculdade (com PDFs)

> Sou estudante EAD (Anhanguera) e preciso de uma trilha de estudos para a matéria **[NOME DA MATÉRIA]**, com prova em **[DATA DA PROVA no formato AAAA-MM-DD]**. Frente: **faculdade**. Estou anexando os PDFs das unidades.
>
> **CONTEXTO DA MINHA ROTINA**
> - Trabalho na escala 12x36 e meus dias de estudo variam muito: às vezes 1h, às vezes 4h. Por isso uso uma TRILHA DE BLOCOS que vou preenchendo, e não um cronograma diário.
> - Estudo principalmente no iPad, que uso como caderno digital. Gosto de aprender desenhando: esquemas, tabelas, mapas mentais.
> - Não quero só reler PDF. Quero estudo ativo.
>
> **O QUE VOCÊ DEVE FAZER**
> 1. Leia TODOS os PDFs por completo. Se algum vier incompleto (só títulos, páginas que eram vídeo ou imagem), avise no campo `avisos` do bloco correspondente e complete com a teoria padrão do tema, deixando claro o que não veio do PDF.
> 2. Divida o conteúdo em blocos de 30 a 45 min (`tipo: "conteudo"`), agrupados por unidade, normalmente 3 ou 4 blocos por unidade.
> 3. Cada bloco de conteúdo deve ter:
>    - `saber` ("O que você precisa saber"): resumo enxuto em Markdown, só o que cai na prova (autores + ano + ideia-chave, conceitos, siglas, listas e comparações), com os termos importantes em **negrito**.
>    - `atividade` ("Atividade no iPad"): uma tarefa concreta de desenhar ou anotar (linha do tempo, tabela comparativa, pirâmide, mapa mental, diagrama). Quando der, aplique o conteúdo a algo da minha vida real (trabalho, minha consultoria MADIA).
>    - `tags`: uma ou mais entre `Ler`, `iPad`, `Praticar`.
>    - `avisos` (opcional): quando o PDF tiver erro, inconsistência ou lacuna.
> 4. No fim de CADA unidade, inclua um bloco `tipo: "quiz"` (10 min, tag `Praticar`) com 4 a 5 questões de múltipla escolha no estilo da prova da Anhanguera (associar autor e ideia, achar a alternativa incorreta, conceitos). Cada questão tem 4 ou 5 `alternativas`, o índice da `correta` (começando em 0) e uma `explicacao` curta de por que a certa é certa.
> 5. Se a matéria tiver cálculo (ex.: matemática financeira, capital de giro), troque parte da leitura por `exercicios` (Markdown): exercícios resolvidos passo a passo e exercícios para eu fazer, com gabarito.
> 6. Termine com uma unidade chamada "Reta final" contendo, nesta ordem: um bloco `revisao` (revisão de memória), um bloco `simulado` SEM o campo `quiz` (o app monta o simulado juntando todas as questões) e um bloco `vespera` (revisão relâmpago para a véspera).
>
> **FORMATO DA ENTREGA**
> - Entregue **somente** um JSON no formato abaixo, **como arquivo `.json` para download** (não cole o JSON na conversa, porque ele é longo).
> - Use exatamente estes nomes de campos. `tipo` é um de: `conteudo`, `quiz`, `revisao`, `simulado`, `vespera`. `frente` é um de: `faculdade`, `kiwify`, `ingles`, `outro`. `duracao_min` é um número inteiro. O texto dentro de `saber`, `atividade`, `avisos` e `exercicios` é Markdown.
> - Depois do arquivo, me diga em 3 linhas: o volume total de horas, o ritmo necessário até a prova e o que veio faltando nos PDFs.
>
> Exemplo do formato (com conteúdo encurtado):

```json
{
  "versao": 1,
  "trilha": {
    "titulo": "Nome da Matéria",
    "frente": "faculdade",
    "prazo": "2027-02-15",
    "unidades": [
      {
        "titulo": "Unidade 1 — Título da unidade",
        "blocos": [
          {
            "titulo": "Título do bloco",
            "tipo": "conteudo",
            "duracao_min": 40,
            "tags": ["Ler", "iPad"],
            "saber": "- **Autor (ano)**: ideia-chave.\n- **Conceito**: definição curta.",
            "atividade": "Desenhe uma **tabela comparativa** entre X e Y e aplique à MADIA.",
            "avisos": "A página 12 era um vídeo; completei com a teoria padrão."
          },
          {
            "titulo": "Quiz — Unidade 1",
            "tipo": "quiz",
            "duracao_min": 10,
            "tags": ["Praticar"],
            "quiz": [
              {
                "enunciado": "Assinale a alternativa INCORRETA sobre X.",
                "alternativas": ["Opção A", "Opção B", "Opção C", "Opção D"],
                "correta": 2,
                "explicacao": "A opção C está incorreta porque..."
              }
            ]
          }
        ]
      },
      {
        "titulo": "Reta final",
        "blocos": [
          { "titulo": "Revisão de memória", "tipo": "revisao", "duracao_min": 40, "tags": ["iPad"],
            "saber": "O que revisar.", "atividade": "Refaça de memória os esquemas principais." },
          { "titulo": "Simulado misto", "tipo": "simulado", "duracao_min": 30, "tags": ["Praticar"],
            "saber": "Todas as questões, embaralhadas.", "atividade": "Anote o que errou." },
          { "titulo": "Revisão relâmpago (véspera)", "tipo": "vespera", "duracao_min": 20, "tags": ["Ler"],
            "saber": "- Pontos que mais caem.", "atividade": "Leia em voz alta." }
        ]
      }
    ]
  }
}
```

## 2. Curso sem PDF (Kiwify, inglês)

> Quero uma trilha de estudos para o curso **[NOME DO CURSO]**. Frente: **[kiwify ou ingles]**. Não tem prazo. Abaixo está a lista de módulos e aulas do curso (com a descrição de cada uma, quando houver):
>
> **[COLE AQUI A LISTA DE MÓDULOS E AULAS]**
>
> Trabalho na escala 12x36, estudo em blocos de 30 a 45 min, principalmente no iPad, e gosto de estudo ativo (desenhar, praticar, aplicar no meu trabalho e na minha consultoria MADIA).
>
> Monte a trilha assim:
> - Cada módulo vira uma unidade. Agrupe aulas curtas para formar blocos de 30 a 45 min (`tipo: "conteudo"`).
> - `saber`: o que assistir naquele bloco (quais aulas) e os pontos principais que eu devo fixar, em Markdown com **negrito**.
> - `atividade`: uma prática concreta. Em programação: um exercício de código pequeno ou um diagrama. Em inglês: escrever frases, gravar áudio, montar um vocabulário ilustrado.
> - No fim de cada unidade, um bloco `tipo: "quiz"` com 4 a 5 questões de múltipla escolha, cada uma com 4 ou 5 alternativas, `correta` (índice a partir de 0) e `explicacao`.
> - Não inclua `prazo` nem a unidade "Reta final".
>
> Entregue **somente** o JSON no mesmo formato do exemplo da seção 1 (com `"frente": "[kiwify ou ingles]"` e sem `prazo`), **como arquivo `.json` para download**.
