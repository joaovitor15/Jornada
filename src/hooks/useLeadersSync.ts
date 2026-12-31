import { useCallback, useEffect, useRef } from 'react';
import type { User } from '@supabase/supabase-js';
import { LEADERS_CATALOG } from '../data/leadersCatalog';
import {
  supabase,
  type LiderColecaoRow,
  type SargentoColecaoRow,
} from '../lib/supabase';
import type { LeaderCopiesMap } from '../types/leaders';
import {
  criarMapaCopiasInicial,
  migrarRegistrosLegadosComSeguranca,
  possuiAlgumaCopiaSalva,
  resolverMapaCopiasDeLinhasNuvem,
  sanitizarCopiasLider,
} from '../utils/leaders';
import { carregarLideresSalvos } from '../utils/leadersStorage';

const TABLE_NAME = 'lideres_colecao';
const LEGACY_TABLE_NAME = 'sargentos_colecao';
const LEADERS_STORAGE_KEY = 'boom-beach-lideres-colecao-v1';
const DEBOUNCE_MS = 400;

function clonarMapa(mapa: LeaderCopiesMap): LeaderCopiesMap {
  const copia: LeaderCopiesMap = {};
  for (const lider of LEADERS_CATALOG) {
    copia[lider.id] = sanitizarCopiasLider(mapa[lider.id] ?? 0);
  }
  return copia;
}

export function useLeadersSync(
  user: User | null,
  copiasPorLider: LeaderCopiesMap,
  onHydrateFromCloud: (mapaNuvem: LeaderCopiesMap) => void,
): void {
  const hydratedUserIdRef = useRef<string | null>(null);
  const activeUserIdRef = useRef<string | null>(null);
  const skipNextSyncRef = useRef<boolean>(false);
  const pendingOfflineSyncRef = useRef<boolean>(false);
  const pendingInitialLoadRef = useRef<boolean>(false);
  const dirtyLocalRef = useRef<boolean>(false);
  const debounceTimerRef = useRef<number | null>(null);
  const syncSequenceRef = useRef<number>(0);
  const syncedSnapshotRef = useRef<LeaderCopiesMap>(criarMapaCopiasInicial());
  const latestMapRef = useRef<LeaderCopiesMap>(copiasPorLider);
  const onHydrateRef = useRef(onHydrateFromCloud);

  latestMapRef.current = copiasPorLider;
  onHydrateRef.current = onHydrateFromCloud;

  const userId = user?.id ?? null;
  activeUserIdRef.current = userId;

  const cancelarDebounce = useCallback(() => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  }, []);

  const sincronizarComNuvem = useCallback(
    async (
      targetUserId: string,
      snapshot: LeaderCopiesMap,
      forcarTodosComCopias: boolean = false,
    ) => {
      if (!supabase || activeUserIdRef.current !== targetUserId) {
        return;
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        pendingOfflineSyncRef.current = true;
        return;
      }

      const currentSeq = ++syncSequenceRef.current;

      try {
        const anterior = syncedSnapshotRef.current;
        const agora = new Date().toISOString();
        const alterados: LiderColecaoRow[] = [];

        for (const lider of LEADERS_CATALOG) {
          const valorAtual = sanitizarCopiasLider(snapshot[lider.id] ?? 0);
          const valorAnterior = sanitizarCopiasLider(anterior[lider.id] ?? 0);

          if (
            valorAtual !== valorAnterior ||
            (forcarTodosComCopias && valorAtual > 0)
          ) {
            alterados.push({
              user_id: targetUserId,
              lider_id: lider.id,
              copias: valorAtual,
              atualizado_em: agora,
            });
          }
        }

        if (alterados.length === 0) {
          dirtyLocalRef.current = false;
          pendingOfflineSyncRef.current = false;
          return;
        }

        const { error } = await supabase
          .from(TABLE_NAME)
          .upsert(alterados, { onConflict: 'user_id,lider_id' });

        if (
          currentSeq !== syncSequenceRef.current ||
          activeUserIdRef.current !== targetUserId
        ) {
          return;
        }

        if (error) {
          pendingOfflineSyncRef.current = true;
          return;
        }

        syncedSnapshotRef.current = clonarMapa(snapshot);
        dirtyLocalRef.current = false;
        pendingOfflineSyncRef.current = false;
      } catch {
        if (
          currentSeq === syncSequenceRef.current &&
          activeUserIdRef.current === targetUserId
        ) {
          pendingOfflineSyncRef.current = true;
        }
      }
    },
    [],
  );

  const tentarMigrarLegadoDaNuvem = useCallback(
    async (targetUserId: string): Promise<LeaderCopiesMap | null> => {
      if (!supabase || activeUserIdRef.current !== targetUserId) {
        return null;
      }

      try {
        const { data, error } = await supabase
          .from(LEGACY_TABLE_NAME)
          .select('nome, copias')
          .eq('user_id', targetUserId)
          .returns<Pick<SargentoColecaoRow, 'nome' | 'copias'>[]>();

        if (error || !data || data.length === 0) {
          return null;
        }

        const migrado = migrarRegistrosLegadosComSeguranca(data);
        return possuiAlgumaCopiaSalva(migrado) ? migrado : null;
      } catch {
        return null;
      }
    },
    [],
  );

  const carregarDaNuvem = useCallback(
    async (targetUserId: string) => {
      if (!supabase || activeUserIdRef.current !== targetUserId) {
        return;
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        hydratedUserIdRef.current = targetUserId;
        pendingInitialLoadRef.current = true;
        return;
      }

      try {
        const { data, error } = await supabase
          .from(TABLE_NAME)
          .select('user_id, lider_id, copias, atualizado_em')
          .eq('user_id', targetUserId)
          .returns<LiderColecaoRow[]>();

        if (activeUserIdRef.current !== targetUserId) {
          return;
        }

        if (error) {
          hydratedUserIdRef.current = targetUserId;
          pendingInitialLoadRef.current = true;
          return;
        }

        pendingInitialLoadRef.current = false;
        hydratedUserIdRef.current = targetUserId;

        if (data && data.length > 0) {
          const { mapa: mapaNuvem, migradoDeLegado } =
            resolverMapaCopiasDeLinhasNuvem(data);
          syncedSnapshotRef.current = migradoDeLegado
            ? criarMapaCopiasInicial()
            : clonarMapa(mapaNuvem);
          if (dirtyLocalRef.current) {
            await sincronizarComNuvem(targetUserId, latestMapRef.current, migradoDeLegado);
            return;
          }
          dirtyLocalRef.current = migradoDeLegado && possuiAlgumaCopiaSalva(mapaNuvem);
          skipNextSyncRef.current = true;
          onHydrateRef.current(mapaNuvem);
          if (migradoDeLegado && possuiAlgumaCopiaSalva(mapaNuvem)) {
            await sincronizarComNuvem(targetUserId, mapaNuvem, true);
          }
          return;
        }

        // Sem registros ainda na nova tabela: tenta preservar correspondências exatas da tabela anterior
        const migradoLegado = await tentarMigrarLegadoDaNuvem(targetUserId);
        if (activeUserIdRef.current !== targetUserId) {
          return;
        }

        const combinado = clonarMapa(latestMapRef.current);
        if (migradoLegado) {
          for (const lider of LEADERS_CATALOG) {
            const valorLegado = sanitizarCopiasLider(migradoLegado[lider.id] ?? 0);
            if (valorLegado > combinado[lider.id]) {
              combinado[lider.id] = valorLegado;
            }
          }
        }

        syncedSnapshotRef.current = criarMapaCopiasInicial();

        if (possuiAlgumaCopiaSalva(combinado)) {
          skipNextSyncRef.current = true;
          onHydrateRef.current(combinado);
          await sincronizarComNuvem(targetUserId, combinado, true);
        }
      } catch {
        if (activeUserIdRef.current === targetUserId) {
          hydratedUserIdRef.current = targetUserId;
          pendingInitialLoadRef.current = true;
        }
      }
    },
    [sincronizarComNuvem, tentarMigrarLegadoDaNuvem],
  );

  useEffect(() => {
    if (!userId || !supabase) {
      cancelarDebounce();
      hydratedUserIdRef.current = null;
      skipNextSyncRef.current = false;
      pendingOfflineSyncRef.current = false;
      pendingInitialLoadRef.current = false;
      dirtyLocalRef.current = false;
      syncedSnapshotRef.current = criarMapaCopiasInicial();
      return;
    }

    if (hydratedUserIdRef.current !== userId) {
      void carregarDaNuvem(userId);
    }
  }, [userId, cancelarDebounce, carregarDaNuvem]);

  useEffect(() => {
    if (!userId || !supabase) {
      return;
    }

    if (hydratedUserIdRef.current !== userId) {
      return;
    }

    if (skipNextSyncRef.current) {
      skipNextSyncRef.current = false;
      return;
    }

    dirtyLocalRef.current = true;
    cancelarDebounce();

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      pendingOfflineSyncRef.current = true;
      return;
    }

    debounceTimerRef.current = window.setTimeout(() => {
      debounceTimerRef.current = null;
      void sincronizarComNuvem(userId, latestMapRef.current);
    }, DEBOUNCE_MS);
  }, [copiasPorLider, userId, cancelarDebounce, sincronizarComNuvem]);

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
        void sincronizarComNuvem(effectUserId, latestMapRef.current);
      }
    };
  }, [userId, cancelarDebounce, sincronizarComNuvem]);

  useEffect(() => {
    if (!userId || !supabase) {
      return;
    }

    const flushPendingSync = () => {
      const hadPendingTimer = debounceTimerRef.current !== null;
      cancelarDebounce();
      if (
        (hadPendingTimer || dirtyLocalRef.current || pendingOfflineSyncRef.current) &&
        hydratedUserIdRef.current === userId
      ) {
        void sincronizarComNuvem(userId, latestMapRef.current);
      }
    };

    const handleOffline = () => {
      cancelarDebounce();
    };

    const handleOnline = () => {
      if (pendingOfflineSyncRef.current || dirtyLocalRef.current) {
        void sincronizarComNuvem(userId, latestMapRef.current);
      } else if (pendingInitialLoadRef.current) {
        void carregarDaNuvem(userId);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushPendingSync();
      }
    };

    const handleStorage = (event: StorageEvent) => {
      if (
        event.key !== LEADERS_STORAGE_KEY ||
        !event.newValue ||
        event.newValue === event.oldValue
      ) {
        return;
      }
      if (dirtyLocalRef.current || debounceTimerRef.current !== null) {
        return;
      }
      try {
        const nextMap = carregarLideresSalvos();
        syncedSnapshotRef.current = clonarMapa(nextMap);
        skipNextSyncRef.current = true;
        onHydrateRef.current(nextMap);
      } catch {
        // Ignora conteúdo inválido vindo de outra aba
      }
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    window.addEventListener('pagehide', flushPendingSync);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('pagehide', flushPendingSync);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('storage', handleStorage);
    };
  }, [userId, cancelarDebounce, carregarDaNuvem, sincronizarComNuvem]);
}
