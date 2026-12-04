# Estudos — app de rotina de estudos

PWA pessoal que organiza cada matéria como uma **trilha de blocos** de 30–45 min, recomenda o próximo bloco pela urgência das provas e pelo tempo parado, acompanha a sequência de dias e sincroniza entre iPad, celular e notebook.

- Design: `docs/superpowers/specs/2026-12-04-app-estudos-design.md`
- Prompt para gerar as trilhas no chat do Claude: `docs/prompt-gerar-trilha.md` (também dentro do app, em Importar → "Como gerar o JSON")
- Exemplo de trilha para importar: `examples/trilha-exemplo.json`

## Modo demonstração (sem banco)

Sem o `.env.local` (ou com `VITE_MODO_DEMO=1`), o app abre direto, sem login, com duas trilhas de exemplo e um histórico de estudos.
Tudo o que você faz (concluir blocos, quiz, importar, mudar prazo) fica salvo só no navegador. O botão "Restaurar exemplo", na faixa amarela, volta ao início.

`npm install` e `npm run dev`, depois abra http://localhost:5173. Para testar no iPad ou no celular na mesma rede Wi-Fi: `npm run dev -- --host` e abra o endereço "Network" que aparecer.

## Rodar localmente

1. Configure o Supabase seguindo `docs/setup-supabase.md` (cria o `.env.local`).
2. `npm install`
3. `npm run dev` → abra http://localhost:5173

Comandos: `npm test` (testes), `npm run build` (build de produção), `npm run preview` (servir o build).

## Publicar na Vercel

1. Suba o repositório para o GitHub.
2. Na Vercel: **Add New → Project**, importe o repositório (framework: Vite).
3. Em **Environment Variables**, adicione `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
4. Deploy.

## Instalar nos aparelhos

- **iPad / iPhone:** abra o site no Safari → Compartilhar → **Adicionar à Tela de Início**. Abra pelo ícone e entre com o código do e-mail.
- **Android / notebook (Chrome ou Edge):** ícone de instalar na barra de endereço.

## Estrutura

- `src/domain/` — regras puras (datas em São Paulo, importação, ritmo, sequência, recomendação, simulado), todas com testes.
- `src/data/` — Supabase, cache persistido em IndexedDB e fila de ações offline.
- `src/ui/` — telas (Estudar agora, Trilhas, Trilha, Importar, Progresso, Login).
- `supabase/migrations/` — schema do banco com RLS e a função `importar_trilha`.
- `scripts/gerar-icones.mjs` — gera os ícones do PWA.
