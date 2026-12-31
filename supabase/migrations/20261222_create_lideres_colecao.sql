-- Tabela da coleção fixa de Líderes de Esquadrão - Boom Beach
-- Migração aditiva e segura: não altera calculadora_estado nem apaga tabelas existentes.
-- Execute este script no SQL Editor do seu projeto Supabase.

create table if not exists public.lideres_colecao (
  user_id uuid not null references auth.users (id) on delete cascade,
  lider_id text not null check (char_length(btrim(lider_id)) > 0),
  copias integer not null default 0 check (copias >= 0 and copias <= 5),
  atualizado_em timestamptz not null default now(),
  primary key (user_id, lider_id)
);

alter table public.lideres_colecao enable row level security;

drop policy if exists "Usuários podem ler apenas os próprios líderes" on public.lideres_colecao;
create policy "Usuários podem ler apenas os próprios líderes"
  on public.lideres_colecao
  for select
  using (user_id = auth.uid());

drop policy if exists "Usuários podem inserir apenas os próprios líderes" on public.lideres_colecao;
create policy "Usuários podem inserir apenas os próprios líderes"
  on public.lideres_colecao
  for insert
  with check (user_id = auth.uid());

drop policy if exists "Usuários podem atualizar apenas os próprios líderes" on public.lideres_colecao;
create policy "Usuários podem atualizar apenas os próprios líderes"
  on public.lideres_colecao
  for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "Usuários podem remover apenas os próprios líderes" on public.lideres_colecao;
create policy "Usuários podem remover apenas os próprios líderes"
  on public.lideres_colecao
  for delete
  using (user_id = auth.uid());
