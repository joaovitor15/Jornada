import { useCallback, useEffect, useRef } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase, type TrackerEstadoRow } from '../lib/supabase';
import type {
  ActiveUpgradesMap,
  ArmoryCapMode,
  TrackerCatalogItem,
  TrackerProgressMap,
} from '../types/tracker';
import { HQ_ITEM_ID } from '../utils/trackerData';
import {
  loadSavedTrackerState,
  sanitizeActiveUpgradesMap,
  sanitizeProgressMap,
} from '../utils/trackerStorage';

const TABLE_NAME = 'bb_tracker_estado';
const TRACKER_STORAGE_KEY = 'boom-beach-static-tracker-state-v2';
const DEBOUNCE_MS = 800;

const SELECT_COLUMNS = [
  'user_id',
  'hq_level',
  'armory_cap_mode',
  'progress',
  'active_upgrades',
  'hide_maxed',
  'builder_count',
  'updated_at',
].join(', ');

export interface TrackerSyncSnapshot {
  hqLevel: number;
  armoryCapMode: ArmoryCapMode;
  progress: TrackerProgressMap;
  activeUpgrades: ActiveUpgradesMap;
  hideMaxed: boolean;
  builderCount: 1 | 2;
}

function clampInteger(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  const rounded = Math.trunc(value);
  if (rounded < min) return min;
  if (rounded > max) return max;
  return rounded;
}

function hasLocalTrackerData(snapshot: TrackerSyncSnapshot): boolean {
  return (
    snapshot.hqLevel > 1 ||
    Object.keys(snapshot.progress).length > 0 ||
    Object.keys(snapshot.activeUpgrades).length > 0 ||
    snapshot.hideMaxed ||
    snapshot.builderCount === 2
  );
}

function rowToSnapshot(
  row: Partial<TrackerEstadoRow>,
  catalog: TrackerCatalogItem[],
): TrackerSyncSnapshot {
  const hqMax = catalog.find((item) => item.id === HQ_ITEM_ID)?.maxLevel ?? 29;
  const sanitized = sanitizeProgressMap(row.progress, catalog);
  const activeUpgrades = sanitizeActiveUpgradesMap(row.active_upgrades, catalog);
  const armoryCapMode: ArmoryCapMode =
    row.armory_cap_mode === 'current_armory'
      ? 'current_armory'
      : 'hq_max_armory';
  const hqLevel = clampInteger(
    row.hq_level,
    1,
    hqMax,
    sanitized.extractedHqLevel ?? 1,
  );
  const builderCount: 1 | 2 = row.builder_count === 2 ? 2 : 1;
  const hideMaxed = Boolean(row.hide_maxed);

  return {
    hqLevel,
    armoryCapMode,
    progress: sanitized.progress,
    activeUpgrades,
    hideMaxed,
    builderCount,
  };
}

function snapshotToRow(
  userId: string,
  snapshot: TrackerSyncSnapshot,
  updatedAtIso: string,
): TrackerEstadoRow {
  return {
    user_id: userId,
    hq_level: snapshot.hqLevel,
    armory_cap_mode: snapshot.armoryCapMode,
    progress: snapshot.progress as unknown as Record<string, unknown>,
    active_upgrades: snapshot.activeUpgrades as unknown as Record<string, unknown>,
    hide_maxed: snapshot.hideMaxed,
    builder_count: snapshot.builderCount,
    updated_at: updatedAtIso,
  };
}

/**
 * Sincroniza o estado completo do Tracker de Progresso do Boom Beach com a tabela `bb_tracker_estado`
 * na Supabase (mesmo padrão de `useCloudSync` e `useLeadersSync`), preservando o
 * funcionamento offline via `localStorage` e sincronizando timers entre dispositivos.
 */
export function useTrackerSync(
  user: User | null,
  catalog: TrackerCatalogItem[],
  localHydrated: boolean,
  snapshot: TrackerSyncSnapshot,
  onHydrateFromCloud: (cloudSnapshot: TrackerSyncSnapshot) => boolean,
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
  const latestSnapshotRef = useRef<TrackerSyncSnapshot>(snapshot);
  const latestCatalogRef = useRef<TrackerCatalogItem[]>(catalog);
  const onHydrateRef = useRef(onHydrateFromCloud);

  latestSnapshotRef.current = snapshot;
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
    async (targetUserId: string, stateToSave: TrackerSyncSnapshot) => {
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
        const payload = snapshotToRow(targetUserId, stateToSave, updatedAtIso);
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
          .maybeSingle<Partial<TrackerEstadoRow>>();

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
            await salvarNaNuvem(targetUserId, latestSnapshotRef.current);
            return;
          }

          lastCloudUpdatedAtRef.current = remoteUpdatedAt;
          const cloudSnapshot = rowToSnapshot(data, latestCatalogRef.current);
          const resolvedExpired = onHydrateRef.current(cloudSnapshot);
          // Se algum timer expirou enquanto o usuário esteve fora, deixa o próximo save atualizar a nuvem
          dirtyLocalRef.current = resolvedExpired;
          skipNextSaveRef.current = !resolvedExpired;
        } else if (!onlyIfNewer && hasLocalTrackerData(latestSnapshotRef.current)) {
          await salvarNaNuvem(targetUserId, latestSnapshotRef.current);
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
      void salvarNaNuvem(userId, latestSnapshotRef.current);
    }, DEBOUNCE_MS);
  }, [
    snapshot,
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
        void salvarNaNuvem(effectUserId, latestSnapshotRef.current);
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
        void salvarNaNuvem(userId, latestSnapshotRef.current);
      }
    };

    const handleOffline = () => {
      cancelarDebounce();
    };

    const handleOnline = () => {
      if (pendingOfflineSaveRef.current || dirtyLocalRef.current) {
        void salvarNaNuvem(userId, latestSnapshotRef.current);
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
        event.key !== TRACKER_STORAGE_KEY ||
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
        const saved = loadSavedTrackerState(latestCatalogRef.current);
        skipNextSaveRef.current = true;
        onHydrateRef.current({
          ...saved,
          hideMaxed: latestSnapshotRef.current.hideMaxed,
          builderCount: latestSnapshotRef.current.builderCount,
        });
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
