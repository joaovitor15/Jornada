-- Tabela da coleção pessoal de Sargentos - Boom Beach
-- Migração aditiva e segura: não altera calculadora_estado nem apaga tabelas existentes.
-- Execute este script no SQL Editor do seu projeto Supabase.

create table if not exists public.sargentos_colecao (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  nome text not null check (char_length(btrim(nome)) > 0),
  nome_normalizado text not null check (char_length(btrim(nome_normalizado)) > 0),
  copias integer not null default 1 check (copias >= 0),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  constraint sargentos_colecao_user_nome_unique unique (user_id, nome_normalizado)
);

alter table public.sargentos_colecao enable row level security;

drop policy if exists "Usuários podem ler apenas os próprios sargentos" on public.sargentos_colecao;
create policy "Usuários podem ler apenas os próprios sargentos"
  on public.sargentos_colecao
  for select
  using (user_id = auth.uid());

drop policy if exists "Usuários podem inserir apenas os próprios sargentos" on public.sargentos_colecao;
create policy "Usuários podem inserir apenas os próprios sargentos"
  on public.sargentos_colecao
  for insert
  with check (user_id = auth.uid());

drop policy if exists "Usuários podem atualizar apenas os próprios sargentos" on public.sargentos_colecao;
create policy "Usuários podem atualizar apenas os próprios sargentos"
  on public.sargentos_colecao
  for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "Usuários podem remover apenas os próprios sargentos" on public.sargentos_colecao;
create policy "Usuários podem remover apenas os próprios sargentos"
  on public.sargentos_colecao
  for delete
  using (user_id = auth.uid());
