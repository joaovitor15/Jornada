-- Migração segura e aditiva: adiciona a coluna tropa_nivel na tabela calculadora_estado
-- para salvar o nível da tropa evoluída na aba Arsenal (reutilizando alvo_ouro para o custo de Ouro).
-- Não apaga nem recria a tabela e preserva todos os dados e políticas RLS existentes.
-- Execute este script no SQL Editor do seu projeto Supabase.

alter table public.calculadora_estado
  add column if not exists tropa_nivel integer not null default 0 check (tropa_nivel >= 0);
