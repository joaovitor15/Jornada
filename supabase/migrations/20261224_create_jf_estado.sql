-- Tabela de estado da Jornada Financeira (Fase 1)
-- Usa a mesma Supabase de Boom Beach (bb_tracker_estado) e Clash of Clans (coc_tracker_estado).
-- Execute este script no SQL Editor do seu projeto Supabase.

create table if not exists public.jf_estado (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.jf_estado enable row level security;

drop policy if exists "Usuários podem ler apenas a própria jornada" on public.jf_estado;
create policy "Usuários podem ler apenas a própria jornada"
  on public.jf_estado
  for select
  using (user_id = auth.uid());

drop policy if exists "Usuários podem inserir apenas a própria jornada" on public.jf_estado;
create policy "Usuários podem inserir apenas a própria jornada"
  on public.jf_estado
  for insert
  with check (user_id = auth.uid());

drop policy if exists "Usuários podem atualizar apenas a própria jornada" on public.jf_estado;
create policy "Usuários podem atualizar apenas a própria jornada"
  on public.jf_estado
  for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "Usuários podem remover apenas a própria jornada" on public.jf_estado;
create policy "Usuários podem remover apenas a própria jornada"
  on public.jf_estado
  for delete
  using (user_id = auth.uid());
