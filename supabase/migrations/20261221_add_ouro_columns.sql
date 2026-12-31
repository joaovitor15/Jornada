-- Migração segura: adiciona colunas de Ouro na tabela existente calculadora_estado
-- Não apaga nem recria a tabela e preserva todos os dados e políticas RLS existentes.
-- Execute este script no SQL Editor do seu projeto Supabase.

alter table public.calculadora_estado
  add column if not exists base_ouro bigint not null default 0 check (base_ouro >= 0),
  add column if not exists barco_ouro bigint not null default 0 check (barco_ouro >= 0),
  add column if not exists alvo_ouro bigint not null default 0 check (alvo_ouro >= 0);
