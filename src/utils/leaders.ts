import {
  LEADER_IDS_SET,
  LEADERS_CATALOG,
  LEGACY_TO_CANONICAL_LEADER_ID,
  MAX_LEADER_COPIES,
} from '../data/leadersCatalog';
import type {
  LeaderCopiesMap,
  LeaderDefinition,
  RarityFilter,
} from '../types/leaders';

export function normalizarTextoLider(texto: string): string {
  return texto
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/ø/gi, 'o')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function sanitizarCopiasLider(valor: unknown): number {
  if (typeof valor !== 'number' || !Number.isFinite(valor)) {
    return 0;
  }
  const inteiro = Math.trunc(valor);
  if (inteiro <= 0) {
    return 0;
  }
  return Math.min(MAX_LEADER_COPIES, inteiro);
}

export function criarMapaCopiasInicial(): LeaderCopiesMap {
  const mapa: LeaderCopiesMap = {};
  for (const lider of LEADERS_CATALOG) {
    mapa[lider.id] = 0;
  }
  return mapa;
}

export function normalizarMapaCopias(
  bruto: Record<string, unknown>,
): LeaderCopiesMap {
  const mapa = criarMapaCopiasInicial();
  const canonicosPresentes = new Set<string>();

  for (const [id, valor] of Object.entries(bruto)) {
    if (LEADER_IDS_SET.has(id)) {
      mapa[id] = sanitizarCopiasLider(valor);
      canonicosPresentes.add(id);
    }
  }

  for (const [id, valor] of Object.entries(bruto)) {
    const canonico = LEGACY_TO_CANONICAL_LEADER_ID.get(id);
    if (canonico && !canonicosPresentes.has(canonico)) {
      mapa[canonico] = sanitizarCopiasLider(valor);
    }
  }

  return mapa;
}

export interface CloudLeaderRowLike {
  lider_id: string;
  copias: number;
}

export function resolverMapaCopiasDeLinhasNuvem(
  rows: readonly CloudLeaderRowLike[],
): { mapa: LeaderCopiesMap; migradoDeLegado: boolean } {
  const mapa = criarMapaCopiasInicial();
  const canonicosPresentes = new Set<string>();
  let migradoDeLegado = false;

  for (const row of rows) {
    if (LEADER_IDS_SET.has(row.lider_id)) {
      mapa[row.lider_id] = sanitizarCopiasLider(row.copias);
      canonicosPresentes.add(row.lider_id);
    }
  }

  for (const row of rows) {
    const canonico = LEGACY_TO_CANONICAL_LEADER_ID.get(row.lider_id);
    if (canonico && !canonicosPresentes.has(canonico)) {
      mapa[canonico] = sanitizarCopiasLider(row.copias);
      migradoDeLegado = true;
    }
  }

  return { mapa, migradoDeLegado };
}

export function alterarCopiasLider(
  mapa: LeaderCopiesMap,
  liderId: string,
  delta: number,
): LeaderCopiesMap {
  if (!LEADER_IDS_SET.has(liderId)) {
    return mapa;
  }
  const atual = sanitizarCopiasLider(mapa[liderId] ?? 0);
  const proximo = sanitizarCopiasLider(atual + delta);
  if (proximo === atual) {
    return mapa;
  }
  return {
    ...mapa,
    [liderId]: proximo,
  };
}

export function filtrarLideres(
  catalogo: readonly LeaderDefinition[],
  busca: string,
  filtroRaridade: RarityFilter,
): LeaderDefinition[] {
  const termo = normalizarTextoLider(busca);

  return catalogo.filter((lider) => {
    if (filtroRaridade !== 'todos' && lider.raridade !== filtroRaridade) {
      return false;
    }
    if (!termo) {
      return true;
    }
    return (
      normalizarTextoLider(lider.nome).includes(termo) ||
      normalizarTextoLider(lider.tropa).includes(termo) ||
      normalizarTextoLider(lider.tropaOriginal).includes(termo)
    );
  });
}

/**
 * Ordenação determinística dentro de cada lista (Normais ou Elite):
 * 1. Líderes liberados (>= 1 cópia) primeiro; depois líderes com 0 cópias.
 * 2. Dentro de cada grupo, Tenentes antes de Sargentos.
 * 3. Ordem original estável preservada entre líderes do mesmo tipo.
 */
export function ordenarLideresPorProgresso(
  lideres: readonly LeaderDefinition[],
  copiasPorLider: LeaderCopiesMap,
): LeaderDefinition[] {
  return lideres
    .map((lider, indiceOriginal) => ({
      lider,
      indiceOriginal,
      liberado: sanitizarCopiasLider(copiasPorLider[lider.id] ?? 0) >= 1 ? 0 : 1,
      pesoCategoria: lider.categoria === 'tenente' ? 0 : 1,
    }))
    .sort((a, b) => {
      if (a.liberado !== b.liberado) {
        return a.liberado - b.liberado;
      }
      if (a.pesoCategoria !== b.pesoCategoria) {
        return a.pesoCategoria - b.pesoCategoria;
      }
      return a.indiceOriginal - b.indiceOriginal;
    })
    .map((item) => item.lider);
}

function removerPrefixoPatente(nomeNormalizado: string): string {
  return nomeNormalizado.replace(/^(sgt\.?|lt\.?|ten\.?)\s+/i, '').trim();
}

// Mapa de correspondência estrita e sem ambiguidade para migração segura de registros antigos
const EXACT_ALIAS_MAP: ReadonlyMap<string, string> = (() => {
  const contagem = new Map<string, string[]>();

  const registrar = (chave: string, id: string) => {
    if (!chave) return;
    const lista = contagem.get(chave) ?? [];
    if (!lista.includes(id)) {
      lista.push(id);
      contagem.set(chave, lista);
    }
  };

  for (const lider of LEADERS_CATALOG) {
    const completo = normalizarTextoLider(lider.nome);
    registrar(completo, lider.id);

    const semPatente = removerPrefixoPatente(completo);
    if (semPatente && semPatente !== completo) {
      registrar(semPatente, lider.id);
    }
  }

  const unicos = new Map<string, string>();
  for (const [chave, ids] of contagem.entries()) {
    if (ids.length === 1) {
      unicos.set(chave, ids[0]);
    }
  }
  return unicos;
})();

/**
 * Associa um nome legado a um líder da lista fixa apenas quando há correspondência exata e única.
 * Nomes duvidosos ou parciais retornam null e não recebem cópias automaticamente.
 */
export function corresponderLiderComSeguranca(nomeLegado: string): string | null {
  const normalizado = normalizarTextoLider(nomeLegado);
  if (!normalizado) {
    return null;
  }

  const direto = EXACT_ALIAS_MAP.get(normalizado);
  if (direto) {
    return direto;
  }

  const semPatente = removerPrefixoPatente(normalizado);
  if (semPatente && semPatente !== normalizado) {
    return EXACT_ALIAS_MAP.get(semPatente) ?? null;
  }

  return null;
}

export interface LegacySergeantRecord {
  nome: string;
  copias: number;
}

export function migrarRegistrosLegadosComSeguranca(
  registros: readonly LegacySergeantRecord[],
): LeaderCopiesMap {
  const mapa = criarMapaCopiasInicial();

  for (const reg of registros) {
    if (!reg || typeof reg.nome !== 'string') {
      continue;
    }
    const liderId = corresponderLiderComSeguranca(reg.nome);
    if (!liderId) {
      continue;
    }
    const copias = sanitizarCopiasLider(reg.copias);
    if (copias > mapa[liderId]) {
      mapa[liderId] = copias;
    }
  }

  return mapa;
}

export function possuiAlgumaCopiaSalva(mapa: LeaderCopiesMap): boolean {
  return Object.values(mapa).some((valor) => sanitizarCopiasLider(valor) > 0);
}
