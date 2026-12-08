-- App de estudos — schema inicial (um usuário por conta, RLS em tudo)

create table public.trilhas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  titulo text not null,
  frente text not null check (frente in ('faculdade', 'kiwify', 'ingles', 'outro')),
  prazo date,
  cor text not null default '#c4502f',
  arquivada boolean not null default false,
  criada_em timestamptz not null default now()
);

create table public.unidades (
  id uuid primary key default gen_random_uuid(),
  trilha_id uuid not null references public.trilhas on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  ordem int not null,
  titulo text not null,
  resumo text
);

create table public.blocos (
  id uuid primary key default gen_random_uuid(),
  unidade_id uuid not null references public.unidades on delete cascade,
  trilha_id uuid not null references public.trilhas on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  ordem int not null,
  titulo text not null,
  tipo text not null check (tipo in ('conteudo', 'quiz', 'revisao', 'simulado', 'vespera', 'portal')),
  tags text[] not null default '{}',
  saber text not null default '',
  atividade text not null default '',
  avisos text,
  exercicios text,
  quiz jsonb
);

create table public.conclusoes (
  bloco_id uuid primary key references public.blocos on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  concluido_em timestamptz not null default now()
);

create table public.tentativas_quiz (
  id uuid primary key default gen_random_uuid(),
  bloco_id uuid not null references public.blocos on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  acertos int not null,
  total int not null,
  feito_em timestamptz not null default now()
);

create index on public.unidades (trilha_id);
create index on public.blocos (trilha_id);
create index on public.tentativas_quiz (bloco_id);

do $$
declare t text;
begin
  foreach t in array array['trilhas', 'unidades', 'blocos', 'conclusoes', 'tentativas_quiz'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy "dono" on public.%I for all using (user_id = auth.uid()) with check (user_id = auth.uid())', t);
  end loop;
end $$;

-- Importa uma trilha completa (JSON v1 já validado no app) numa única transação.
create or replace function public.importar_trilha(dados jsonb)
returns uuid
language plpgsql
security invoker
as $$
declare
  paleta text[] := array['#c4502f', '#2f7fc0', '#5b8a63', '#8a3f86', '#c08a1a', '#a0642d'];
  qtd int;
  v_trilha uuid;
  v_unidade uuid;
  u jsonb;
  b jsonb;
  ui int;
  bi int;
begin
  select count(*) into qtd from public.trilhas where user_id = auth.uid();

  insert into public.trilhas (titulo, frente, prazo, cor)
  values (
    dados #>> '{trilha,titulo}',
    dados #>> '{trilha,frente}',
    nullif(dados #>> '{trilha,prazo}', '')::date,
    paleta[(qtd % array_length(paleta, 1)) + 1]
  )
  returning id into v_trilha;

  ui := 0;
  for u in select * from jsonb_array_elements(dados #> '{trilha,unidades}') loop
    insert into public.unidades (trilha_id, ordem, titulo, resumo)
    values (v_trilha, ui, u ->> 'titulo', u ->> 'resumo')
    returning id into v_unidade;

    bi := 0;
    for b in select * from jsonb_array_elements(u -> 'blocos') loop
      insert into public.blocos (unidade_id, trilha_id, ordem, titulo, tipo, tags,
                                 saber, atividade, avisos, exercicios, quiz)
      values (
        v_unidade, v_trilha, bi, b ->> 'titulo', b ->> 'tipo',
        coalesce(array(select jsonb_array_elements_text(b -> 'tags')), '{}'),
        coalesce(b ->> 'saber', ''), coalesce(b ->> 'atividade', ''),
        b ->> 'avisos', b ->> 'exercicios', b -> 'quiz'
      );
      bi := bi + 1;
    end loop;
    ui := ui + 1;
  end loop;

  return v_trilha;
end $$;
