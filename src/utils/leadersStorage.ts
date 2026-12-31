import type { LeaderCopiesMap } from '../types/leaders';
import {
  criarMapaCopiasInicial,
  migrarRegistrosLegadosComSeguranca,
  normalizarMapaCopias,
  possuiAlgumaCopiaSalva,
  type LegacySergeantRecord,
} from './leaders';

const LEADERS_STORAGE_KEY = 'boom-beach-lideres-colecao-v1';
const LEGACY_SERGEANTS_STORAGE_KEY = 'boom-beach-sargentos-colecao-v1';

function lerLegadoSeguro(): LegacySergeantRecord[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(LEGACY_SERGEANTS_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    const registros: LegacySergeantRecord[] = [];
    for (const item of parsed) {
      if (
        item &&
        typeof item === 'object' &&
        typeof (item as Record<string, unknown>).nome === 'string' &&
        typeof (item as Record<string, unknown>).copias === 'number'
      ) {
        registros.push({
          nome: (item as Record<string, unknown>).nome as string,
          copias: (item as Record<string, unknown>).copias as number,
        });
      }
    }
    return registros;
  } catch {
    return [];
  }
}

export function carregarLideresSalvos(): LeaderCopiesMap {
  if (typeof window === 'undefined') {
    return criarMapaCopiasInicial();
  }

  try {
    const salvo = window.localStorage.getItem(LEADERS_STORAGE_KEY);
    if (salvo) {
      const parsed = JSON.parse(salvo);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        const bruto = parsed as Record<string, unknown>;
        const normalizado = normalizarMapaCopias(bruto);
        const possuiChaveNaoCanonica = Object.keys(bruto).some(
          (chave) => !(chave in normalizado),
        );
        if (possuiChaveNaoCanonica) {
          salvarLideres(normalizado);
        }
        return normalizado;
      }
    }

    // Primeira abertura após atualização: tenta associar com segurança registros legados exatos
    const legados = lerLegadoSeguro();
    if (legados.length > 0) {
      const migrado = migrarRegistrosLegadosComSeguranca(legados);
      if (possuiAlgumaCopiaSalva(migrado)) {
        salvarLideres(migrado);
        return migrado;
      }
    }

    return criarMapaCopiasInicial();
  } catch {
    return criarMapaCopiasInicial();
  }
}

export function salvarLideres(mapa: LeaderCopiesMap): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(LEADERS_STORAGE_KEY, JSON.stringify(mapa));
  } catch {
    // Ignora falhas de cota ou modo privado sem interromper o uso.
  }
}
