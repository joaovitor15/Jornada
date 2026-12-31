import { useCallback, useEffect, useRef } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase, type CocTrackerEstadoRow } from '../lib/supabase';
import type {
  CocCatalogItem,
  CocLanguage,
  CocTrackerState,
  CocVillageKey,
} from '../types/coc';
import {
  loadSavedCocState,
  sanitizeCocBoostPct,
  sanitizeGearUpInstances,
  sanitizeGearUps,
  sanitizeVillageState,
} from '../utils/cocStorage';

const TABLE_NAME = 'coc_tracker_estado';
const COC_STORAGE_KEY = 'coc-progress-tracker-state-v1';
const DEBOUNCE_MS = 800;

const SELECT_COLUMNS = [
  'user_id',
  'player_tag',
  'language',
  'active_village',
  'hide_maxed',
  'builder_count_home',
  'builder_count_bb',
  'builder_boost_pct',
  'research_boost_pct',
  'home_state',
  'builder_base_state',
  'last_imported_at',
  'updated_at',
].join(', ');

function clampInt(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  const n = Math.trunc(value);
  if (n < min) return min;
  if (n > max) return max;
  return n;
}

function hasLocalCocData(state: CocTrackerState): boolean {
  return (
    state.playerTag.trim().length > 0 ||
    state.home.hallLevel > 1 ||
    state.builderBase.hallLevel > 1 ||
    Object.keys(state.home.levels).length > 0 ||
    Object.keys(state.home.walls).length > 0 ||
    Object.keys(state.home.activeUpgrades).length > 0 ||
    Object.keys(state.builderBase.levels).length > 0 ||
    Object.keys(state.builderBase.walls).length > 0 ||
    Object.keys(state.builderBase.activeUpgrades).length > 0 ||
    state.hideMaxed ||
    state.builderCountHome !== 5 ||
    state.builderCountBB !== 2 ||
    state.boosts.builderBoostPct > 0 ||
    state.boosts.researchBoostPct > 0 ||
    Object.values(state.gearUps ?? {}).some(Boolean) ||
    Object.keys(state.gearUpInstances ?? {}).length > 0 ||
    Boolean(state.lastImportedAt)
  );
}

function rowToState(
  row: Partial<CocTrackerEstadoRow>,
  catalog: CocCatalogItem[],
): CocTrackerState {
  const language: CocLanguage = row.language === 'en' ? 'en' : 'pt';
  const activeVillage: CocVillageKey =
    row.active_village === 'builderBase' ? 'builderBase' : 'home';
  const rawHomeObj =
    row.home_state && typeof row.home_state === 'object'
      ? (row.home_state as Record<string, unknown>)
      : null;

  return {
    playerTag: typeof row.player_tag === 'string' ? row.player_tag : '',
    language,
    activeVillage,
    hideMaxed: Boolean(row.hide_maxed),
    builderCountHome: clampInt(row.builder_count_home, 1, 6, 5),
    builderCountBB: clampInt(row.builder_count_bb, 1, 3, 2),
    boosts: {
      builderBoostPct: sanitizeCocBoostPct(row.builder_boost_pct, 0),
      researchBoostPct: sanitizeCocBoostPct(row.research_boost_pct, 0),
    },
    home: sanitizeVillageState(row.home_state, 'home', catalog),
    builderBase: sanitizeVillageState(
      row.builder_base_state,
      'builderBase',
      catalog,
    ),
    gearUps: sanitizeGearUps(rawHomeObj?.gearUps),
    gearUpInstances: sanitizeGearUpInstances(rawHomeObj?.gearUpInstances),
    lastImportedAt:
      typeof row.last_imported_at === 'string' ? row.last_imported_at : null,
  };
}

function stateToRow(
  userId: string,
  state: CocTrackerState,
  updatedAtIso: string,
): CocTrackerEstadoRow {
  const homeStatePayload: Record<string, unknown> = {
    ...(state.home as unknown as Record<string, unknown>),
    gearUps: state.gearUps ?? {},
    gearUpInstances: state.gearUpInstances ?? {},
  };

  return {
    user_id: userId,
    player_tag: state.playerTag,
    language: state.language,
    active_village: state.activeVillage,
    hide_maxed: state.hideMaxed,
    builder_count_home: state.builderCountHome,
    builder_count_bb: state.builderCountBB,
    builder_boost_pct: state.boosts.builderBoostPct,
    research_boost_pct: state.boosts.researchBoostPct,
    home_state: homeStatePayload,
    builder_base_state: state.builderBase as unknown as Record<string, unknown>,
    last_imported_at: state.lastImportedAt ?? null,
    updated_at: updatedAtIso,
  };
}

/**
 * Sincroniza o estado completo do Tracker de Progresso do Clash of Clans com a
 * tabela dedicada `coc_tracker_estado` na Supabase (mesmo padrão de `useTrackerSync`),
 * mantendo `localStorage` offline e sincronizando timers entre dispositivos.
 */
export function useCocSync(
  user: User | null,
  catalog: CocCatalogItem[],
  localHydrated: boolean,
  state: CocTrackerState,
  onHydrateFromCloud: (cloudState: CocTrackerState) => boolean,
): void {
  const hydratedUserIdRef = useRef<string | null>(null);
  const activeUserIdRef = useRef<string | null>(null);
  const skipNextSaveRef = useRef<boolean>(false);
  const pendingOfflineSaveRef = useRef<boolean>(false);
  const pendingInitialLoadRef = useRef<boolean>(false);
  const dirtyLocalRef = useRef<boolean>(false);
  const debounceTimerRef = useRef<number | null>(null);
  const saveSequenceRef = useRef<number>(0);
  const lastCloudUpdatedAtRef = useRef<string | null>(null);
  const latestStateRef = useRef<CocTrackerState>(state);
  const latestCatalogRef = useRef<CocCatalogItem[]>(catalog);
  const onHydrateRef = useRef(onHydrateFromCloud);

  latestStateRef.current = state;
  latestCatalogRef.current = catalog;
  onHydrateRef.current = onHydrateFromCloud;

  const userId = user?.id ?? null;
  const catalogReady = catalog.length > 0;
  activeUserIdRef.current = userId;

  const cancelarDebounce = useCallback(() => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  }, []);

  const salvarNaNuvem = useCallback(
    async (targetUserId: string, stateToSave: CocTrackerState) => {
      if (!supabase || activeUserIdRef.current !== targetUserId) {
        return;
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        pendingOfflineSaveRef.current = true;
        return;
      }

      const currentSeq = ++saveSequenceRef.current;
      const updatedAtIso = new Date().toISOString();

      try {
        const payload = stateToRow(targetUserId, stateToSave, updatedAtIso);
        const { error } = await supabase
          .from(TABLE_NAME)
          .upsert(payload, { onConflict: 'user_id' });

        if (
          currentSeq !== saveSequenceRef.current ||
          activeUserIdRef.current !== targetUserId
        ) {
          return;
        }

        if (error) {
          pendingOfflineSaveRef.current = true;
          return;
        }

        dirtyLocalRef.current = false;
        lastCloudUpdatedAtRef.current = updatedAtIso;
        pendingOfflineSaveRef.current = false;
      } catch {
        if (
          currentSeq === saveSequenceRef.current &&
          activeUserIdRef.current === targetUserId
        ) {
          pendingOfflineSaveRef.current = true;
        }
      }
    },
    [],
  );

  const carregarDaNuvem = useCallback(
    async (targetUserId: string, onlyIfNewer: boolean = false) => {
      if (
        !supabase ||
        activeUserIdRef.current !== targetUserId ||
        latestCatalogRef.current.length === 0
      ) {
        return;
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        if (!onlyIfNewer) {
          hydratedUserIdRef.current = targetUserId;
          pendingInitialLoadRef.current = true;
        }
        return;
      }

      if (
        onlyIfNewer &&
        (dirtyLocalRef.current || debounceTimerRef.current !== null)
      ) {
        return;
      }

      try {
        const { data, error } = await supabase
          .from(TABLE_NAME)
          .select(SELECT_COLUMNS)
          .eq('user_id', targetUserId)
          .maybeSingle<Partial<CocTrackerEstadoRow>>();

        if (activeUserIdRef.current !== targetUserId) {
          return;
        }

        if (error) {
          if (!onlyIfNewer) {
            hydratedUserIdRef.current = targetUserId;
            pendingInitialLoadRef.current = true;
          }
          return;
        }

        pendingInitialLoadRef.current = false;
        hydratedUserIdRef.current = targetUserId;

        if (data) {
          const remoteUpdatedAt =
            typeof data.updated_at === 'string' ? data.updated_at : null;
          if (
            onlyIfNewer &&
            remoteUpdatedAt &&
            lastCloudUpdatedAtRef.current &&
            remoteUpdatedAt <= lastCloudUpdatedAtRef.current
          ) {
            return;
          }

          if (dirtyLocalRef.current) {
            await salvarNaNuvem(targetUserId, latestStateRef.current);
            return;
          }

          lastCloudUpdatedAtRef.current = remoteUpdatedAt;
          const cloudState = rowToState(data, latestCatalogRef.current);
          const resolvedExpired = onHydrateRef.current(cloudState);
          dirtyLocalRef.current = resolvedExpired;
          skipNextSaveRef.current = !resolvedExpired;
        } else if (!onlyIfNewer && hasLocalCocData(latestStateRef.current)) {
          await salvarNaNuvem(targetUserId, latestStateRef.current);
        }
      } catch {
        if (activeUserIdRef.current === targetUserId && !onlyIfNewer) {
          hydratedUserIdRef.current = targetUserId;
          pendingInitialLoadRef.current = true;
        }
      }
    },
    [salvarNaNuvem],
  );

  // Carga inicial assim que usuário, catálogo e localStorage estiverem prontos
  useEffect(() => {
    if (!userId || !supabase) {
      cancelarDebounce();
      hydratedUserIdRef.current = null;
      skipNextSaveRef.current = false;
      pendingOfflineSaveRef.current = false;
      pendingInitialLoadRef.current = false;
      dirtyLocalRef.current = false;
      lastCloudUpdatedAtRef.current = null;
      return;
    }

    if (!catalogReady || !localHydrated) {
      return;
    }

    if (hydratedUserIdRef.current !== userId) {
      void carregarDaNuvem(userId, false);
    }
  }, [userId, catalogReady, localHydrated, cancelarDebounce, carregarDaNuvem]);

  // Salvamento automático com debounce sempre que o estado do tracker mudar
  useEffect(() => {
    if (!userId || !supabase || !catalogReady || !localHydrated) {
      return;
    }

    if (hydratedUserIdRef.current !== userId) {
      return;
    }

    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }

    dirtyLocalRef.current = true;
    cancelarDebounce();

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      pendingOfflineSaveRef.current = true;
      return;
    }

    debounceTimerRef.current = window.setTimeout(() => {
      debounceTimerRef.current = null;
      void salvarNaNuvem(userId, latestStateRef.current);
    }, DEBOUNCE_MS);
  }, [
    state,
    userId,
    catalogReady,
    localHydrated,
    cancelarDebounce,
    salvarNaNuvem,
  ]);

  // Flush automático ao sair da tela (desmontar) para não perder edição recente
  useEffect(() => {
    const effectUserId = userId;
    return () => {
      const hadPendingTimer = debounceTimerRef.current !== null;
      cancelarDebounce();
      if (
        effectUserId &&
        supabase &&
        activeUserIdRef.current === effectUserId &&
        (hadPendingTimer || dirtyLocalRef.current)
      ) {
        void salvarNaNuvem(effectUserId, latestStateRef.current);
      }
    };
  }, [userId, cancelarDebounce, salvarNaNuvem]);

  // Reconexão offline/online, flush em pagehide/aba oculta e sincronização entre abas
  useEffect(() => {
    if (!userId || !supabase || !catalogReady || !localHydrated) {
      return;
    }

    const flushPendingSave = () => {
      const hadPendingTimer = debounceTimerRef.current !== null;
      cancelarDebounce();
      if (
        (hadPendingTimer || dirtyLocalRef.current || pendingOfflineSaveRef.current) &&
        hydratedUserIdRef.current === userId
      ) {
        void salvarNaNuvem(userId, latestStateRef.current);
      }
    };

    const handleOffline = () => {
      cancelarDebounce();
    };

    const handleOnline = () => {
      if (pendingOfflineSaveRef.current || dirtyLocalRef.current) {
        void salvarNaNuvem(userId, latestStateRef.current);
      } else if (pendingInitialLoadRef.current) {
        void carregarDaNuvem(userId, false);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushPendingSave();
        return;
      }
      if (
        document.visibilityState === 'visible' &&
        debounceTimerRef.current === null &&
        !pendingOfflineSaveRef.current &&
        !dirtyLocalRef.current &&
        hydratedUserIdRef.current === userId
      ) {
        void carregarDaNuvem(userId, true);
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (
        event.key !== COC_STORAGE_KEY ||
        !event.newValue ||
        event.newValue === event.oldValue
      ) {
        return;
      }
      if (dirtyLocalRef.current || debounceTimerRef.current !== null) {
        return;
      }
      if (latestCatalogRef.current.length === 0) {
        return;
      }
      try {
        const nextState = loadSavedCocState(latestCatalogRef.current);
        skipNextSaveRef.current = true;
        onHydrateRef.current(nextState);
      } catch {
        // Ignora conteúdo inválido vindo de outra aba
      }
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    window.addEventListener('pagehide', flushPendingSave);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('pagehide', flushPendingSave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('storage', handleStorage);
    };
  }, [
    userId,
    catalogReady,
    localHydrated,
    cancelarDebounce,
    carregarDaNuvem,
    salvarNaNuvem,
  ]);
}
