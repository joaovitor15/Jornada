-- Tabela de estado da tela Recrutamento - Boom Beach
-- Migração aditiva e segura (não altera calculadora_estado).
-- Execute este script no SQL Editor do seu projeto Supabase.

create table if not exists public.recrutamento_estado (
  user_id uuid primary key references auth.users (id) on delete cascade,
  field_raro integer not null default 0 check (field_raro >= 0),
  field_sargento integer not null default 0 check (field_sargento >= 0),
  field_epico integer not null default 0 check (field_epico >= 0),
  field_tenente integer not null default 0 check (field_tenente >= 0),
  elite_tenente integer not null default 0 check (elite_tenente >= 0),
  atualizado_em timestamptz not null default now()
);

alter table public.recrutamento_estado enable row level security;

drop policy if exists "Usuários podem ler apenas o próprio recrutamento" on public.recrutamento_estado;
create policy "Usuários podem ler apenas o próprio recrutamento"
  on public.recrutamento_estado
  for select
  using (user_id = auth.uid());

drop policy if exists "Usuários podem inserir apenas o próprio recrutamento" on public.recrutamento_estado;
create policy "Usuários podem inserir apenas o próprio recrutamento"
  on public.recrutamento_estado
  for insert
  with check (user_id = auth.uid());

drop policy if exists "Usuários podem atualizar apenas o próprio recrutamento" on public.recrutamento_estado;
create policy "Usuários podem atualizar apenas o próprio recrutamento"
  on public.recrutamento_estado
  for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
