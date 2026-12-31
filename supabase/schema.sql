-- Tabela de estado da Calculadora de Recursos - Boom Beach
-- Execute este script no SQL Editor do seu projeto Supabase.

create table if not exists public.calculadora_estado (
  user_id uuid primary key references auth.users (id) on delete cascade,
  base_madeira bigint not null default 0 check (base_madeira >= 0),
  base_pedra bigint not null default 0 check (base_pedra >= 0),
  base_ferro bigint not null default 0 check (base_ferro >= 0),
  base_ouro bigint not null default 0 check (base_ouro >= 0),
  barco_madeira bigint not null default 0 check (barco_madeira >= 0),
  barco_pedra bigint not null default 0 check (barco_pedra >= 0),
  barco_ferro bigint not null default 0 check (barco_ferro >= 0),
  barco_ouro bigint not null default 0 check (barco_ouro >= 0),
  alvo_nome text not null default '',
  alvo_nivel integer not null default 0 check (alvo_nivel >= 0),
  alvo_madeira bigint not null default 0 check (alvo_madeira >= 0),
  alvo_pedra bigint not null default 0 check (alvo_pedra >= 0),
  alvo_ferro bigint not null default 0 check (alvo_ferro >= 0),
  alvo_ouro bigint not null default 0 check (alvo_ouro >= 0),
  tropa_nivel integer not null default 0 check (tropa_nivel >= 0),
  updated_at timestamptz not null default now()
);

alter table public.calculadora_estado enable row level security;

create policy "Usuários podem ler apenas o próprio estado"
  on public.calculadora_estado
  for select
  using (auth.uid() = user_id);

create policy "Usuários podem inserir apenas o próprio estado"
  on public.calculadora_estado
  for insert
  with check (auth.uid() = user_id);

create policy "Usuários podem atualizar apenas o próprio estado"
  on public.calculadora_estado
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Usuários podem remover apenas o próprio estado"
  on public.calculadora_estado
  for delete
  using (auth.uid() = user_id);
