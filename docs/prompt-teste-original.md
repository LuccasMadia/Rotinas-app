# Prompt de teste original (usado no chat do Claude)

Referência para o prompt fixo de geração de trilhas. A saída original era um painel HTML;
no app, a saída passa a ser o JSON v1 descrito no design.

---

Sou estudante de Administração EAD (Anhanguera) e preciso de um plano de estudos para a matéria [NOME DA MATÉRIA], com prova até [DATA]. Estou anexando os PDFs das unidades.

CONTEXTO DA MINHA ROTINA
- Trabalho na escala 12x36 e meus dias de estudo variam muito: às vezes 1h, às vezes 4h. Não consigo seguir "X horas por dia".
- Por isso quero uma TRILHA DE BLOCOS que eu vou preenchendo, e não um cronograma diário.
- Abro o portal da faculdade no notebook e estudo principalmente no iPad, que uso como caderno digital. Gosto de aprender desenhando: esquemas, tabelas, mapas mentais.
- Não quero só reler PDF. Quero estudo ativo.

O QUE VOCÊ DEVE FAZER
1. Leia TODOS os PDFs por completo. Se algum vier incompleto (só títulos, páginas que eram vídeo ou imagem), me avise no bloco correspondente e complete com a teoria padrão do tema, deixando claro o que não veio do PDF.
2. Divida o conteúdo em blocos de 30 a 45 min, agrupados por unidade (normalmente 3 ou 4 blocos por unidade). No fim, inclua um bloco de revisão de memória, um simulado misto e uma revisão relâmpago para a véspera.
3. Cada bloco deve ter:
   - "O que você precisa saber": resumo enxuto, só o que cai na prova (autores + ano + ideia-chave, conceitos, siglas, listas e comparações), com os termos importantes em negrito.
   - "Atividade no iPad": uma tarefa concreta de desenhar ou anotar (linha do tempo, tabela comparativa, pirâmide, mapa mental, diagrama). Quando der, aplique o conteúdo a algo da minha vida real (trabalho, minha consultoria MADIA).
   - Tags do tipo de atividade: Ler / iPad / Praticar.
   - Avisos quando o PDF tiver erro, inconsistência ou lacuna.
4. Crie um quiz de múltipla escolha por unidade (4 a 5 questões, no estilo de prova da Anhanguera: associar autor e ideia, achar a alternativa incorreta, conceitos). Cada questão deve ter uma explicação curta de por que a certa é certa. O simulado final junta tudo embaralhado.
5. Se a matéria tiver cálculo (ex.: matemática financeira, capital de giro), troque parte da leitura por exercícios resolvidos passo a passo e exercícios para eu fazer, com gabarito.

COMO ENTREGAR
Um painel interativo em HTML (artifact) que funcione bem no iPad e no notebook, com:
- Cabeçalho com anel de progresso, blocos feitos/total, dias até a prova, tempo de estudo restante e o ritmo necessário ("cerca de X blocos por dia para fechar a tempo"), recalculado automaticamente.
- Campo para eu editar a data da prova.
- Trilha vertical estilo mapa de metrô: cada parada é um bloco expansível. O próximo bloco aparece destacado e aberto.
- Botão "Marcar como concluído" com a data, e quiz interativo com correção e explicação dentro do bloco.
- Progresso salvo de forma persistente, para aparecer igual no notebook e no iPad.
- Tudo em português, visual limpo, sem enrolação.

Depois de entregar, me diga em poucas linhas: o volume total de horas, o ritmo necessário até a prova e o que veio faltando nos PDFs.
