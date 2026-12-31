-- 1) Renomeia a tabela do Boom Beach (preserva todos os dados e políticas RLS)
do $$
begin
  if exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'tracker_estado'
  ) and not exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'bb_tracker_estado'
  ) then
    alter table public.tracker_estado rename to bb_tracker_estado;
  end if;
end $$;

-- 2) Cria a tabela do Clash of Clans com RLS
create table if not exists public.coc_tracker_estado (
  user_id uuid primary key references auth.users (id) on delete cascade,
  player_tag text not null default '',
  language text not null default 'pt' check (language in ('pt', 'en')),
  active_village text not null default 'home' check (active_village in ('home', 'builderBase')),
  hide_maxed boolean not null default false,
  builder_count_home smallint not null default 5 check (builder_count_home >= 1 and builder_count_home <= 6),
  builder_count_bb smallint not null default 2 check (builder_count_bb >= 1 and builder_count_bb <= 3),
  builder_boost_pct smallint not null default 0 check (builder_boost_pct in (0, 10, 15, 20)),
  research_boost_pct smallint not null default 0 check (research_boost_pct in (0, 10, 15, 20)),
  home_state jsonb not null default '{}'::jsonb,
  builder_base_state jsonb not null default '{}'::jsonb,
  last_imported_at timestamptz null,
  updated_at timestamptz not null default now()
);

alter table public.coc_tracker_estado enable row level security;

drop policy if exists "Usuários podem ler apenas o próprio tracker CoC" on public.coc_tracker_estado;
create policy "Usuários podem ler apenas o próprio tracker CoC"
  on public.coc_tracker_estado
  for select
  using (user_id = auth.uid());

drop policy if exists "Usuários podem inserir apenas o próprio tracker CoC" on public.coc_tracker_estado;
create policy "Usuários podem inserir apenas o próprio tracker CoC"
  on public.coc_tracker_estado
  for insert
  with check (user_id = auth.uid());

drop policy if exists "Usuários podem atualizar apenas o próprio tracker CoC" on public.coc_tracker_estado;
create policy "Usuários podem atualizar apenas o próprio tracker CoC"
  on public.coc_tracker_estado
  for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "Usuários podem remover apenas o próprio tracker CoC" on public.coc_tracker_estado;
create policy "Usuários podem remover apenas o próprio tracker CoC"
  on public.coc_tracker_estado
  for delete
  using (user_id = auth.uid());
