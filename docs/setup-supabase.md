# Configurar o Supabase (uma vez)

1. Crie uma conta em https://supabase.com e um projeto novo (plano gratuito). Região: São Paulo (`sa-east-1`).
2. No projeto, abra **SQL Editor → New query**, cole todo o conteúdo de `supabase/migrations/0001_init.sql` e clique em **Run**.
3. **Authentication → Sign In / Providers → Email**: deixe *Email* ativado.
4. **Authentication → Emails → Templates → Magic Link**: troque o corpo do e-mail para mostrar o código, por exemplo:

   ```html
   <h2>Seu código de acesso</h2>
   <p style="font-size:28px;letter-spacing:6px"><strong>{{ .Token }}</strong></p>
   <p>Ele expira em 1 hora.</p>
   ```

   Faça o mesmo no template **Confirm signup** (usado no primeiro login).
5. **Project Settings → API**: copie a *Project URL* e a chave *anon public*.
6. Na raiz do projeto, crie `.env.local`:

   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```

7. Rode `npm run dev`, entre com seu e-mail e o código recebido.
8. Depois do primeiro login, em **Authentication → Sign In / Providers**, desligue **Allow new users to sign up** para ninguém mais criar conta.
9. Na Vercel, adicione as mesmas duas variáveis em **Settings → Environment Variables**.
