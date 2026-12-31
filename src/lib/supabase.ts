import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export interface CalculadoraEstadoRow {
  user_id: string;
  base_madeira: number;
  base_pedra: number;
  base_ferro: number;
  base_ouro: number;
  barco_madeira: number;
  barco_pedra: number;
  barco_ferro: number;
  barco_ouro: number;
  alvo_nome: string;
  alvo_nivel: number;
  alvo_madeira: number;
  alvo_pedra: number;
  alvo_ferro: number;
  alvo_ouro: number;
  tropa_nivel: number;
  updated_at: string;
}

export interface SargentoColecaoRow {
  id: string;
  user_id: string;
  nome: string;
  nome_normalizado: string;
  copias: number;
  criado_em: string;
  atualizado_em: string;
}

export interface LiderColecaoRow {
  user_id: string;
  lider_id: string;
  copias: number;
  atualizado_em: string;
}

export interface TrackerEstadoRow {
  user_id: string;
  hq_level: number;
  armory_cap_mode: string;
  progress: Record<string, unknown>;
  active_upgrades: Record<string, unknown>;
  hide_maxed: boolean;
  builder_count: number;
  updated_at: string;
}

export interface CocTrackerEstadoRow {
  user_id: string;
  player_tag: string;
  language: string;
  active_village: string;
  hide_maxed: boolean;
  builder_count_home: number;
  builder_count_bb: number;
  builder_boost_pct: number;
  research_boost_pct: number;
  home_state: Record<string, unknown>;
  builder_base_state: Record<string, unknown>;
  last_imported_at: string | null;
  updated_at: string;
}

export interface JfEstadoRow {
  user_id: string;
  state: Record<string, unknown>;
  updated_at: string;
}

function isValidSupabaseUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'https:') {
      return true;
    }
    return (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    );
  } catch {
    return false;
  }
}

const supabaseUrl = (
  import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.SUPABASE_URL ||
  ''
).trim();

const supabaseAnonKey = (
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.SUPABASE_ANON_KEY ||
  ''
).trim();

export const isSupabaseConfigured =
  isValidSupabaseUrl(supabaseUrl) && supabaseAnonKey.length > 0;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
