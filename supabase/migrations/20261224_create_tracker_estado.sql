-- Tabela de estado do Tracker de Progresso - Boom Beach
-- Migração aditiva e segura: não altera tabelas existentes.
-- Execute este script no SQL Editor do seu projeto Supabase.

create table if not exists public.tracker_estado (
  user_id uuid primary key references auth.users (id) on delete cascade,
  hq_level smallint not null default 1 check (hq_level >= 1 and hq_level <= 99),
  armory_cap_mode text not null default 'hq_max_armory'
    check (armory_cap_mode in ('hq_max_armory', 'current_armory')),
  progress jsonb not null default '{}'::jsonb,
  active_upgrades jsonb not null default '{}'::jsonb,
  hide_maxed boolean not null default false,
  builder_count smallint not null default 1 check (builder_count in (1, 2)),
  updated_at timestamptz not null default now()
);

alter table public.tracker_estado enable row level security;

drop policy if exists "Usuários podem ler apenas o próprio tracker" on public.tracker_estado;
create policy "Usuários podem ler apenas o próprio tracker"
  on public.tracker_estado
  for select
  using (user_id = auth.uid());

drop policy if exists "Usuários podem inserir apenas o próprio tracker" on public.tracker_estado;
create policy "Usuários podem inserir apenas o próprio tracker"
  on public.tracker_estado
  for insert
  with check (user_id = auth.uid());

drop policy if exists "Usuários podem atualizar apenas o próprio tracker" on public.tracker_estado;
create policy "Usuários podem atualizar apenas o próprio tracker"
  on public.tracker_estado
  for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "Usuários podem remover apenas o próprio tracker" on public.tracker_estado;
create policy "Usuários podem remover apenas o próprio tracker"
  on public.tracker_estado
  for delete
  using (user_id = auth.uid());
