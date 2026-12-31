import { useCallback, useEffect, useRef } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase, type JfEstadoRow } from '../lib/supabase';
import type { JfState } from '../types/jornada';
import { JF_STORAGE_KEY, sanitizeJfState } from '../utils/jornadaStorage';

const TABLE_NAME = 'jf_estado';
const DEBOUNCE_MS = 800;

export type JfSyncScope = 'all' | 'finance' | 'investments';

function hasLocalJfData(state: JfState): boolean {
  return (
    state.transactions.length > 0 ||
    state.cards.length > 0 ||
    state.cardPurchases.length > 0 ||
    state.recurring.length > 0 ||
    state.boxes.length > 0 ||
    state.boxMovements.length > 0 ||
    state.investments.length > 0 ||
    state.profiles.length > 1 ||
    state.profiles.some(
      (p) => p.initialBalanceCents !== 0 || p.name !== 'Principal',
    )
  );
}

function mergeScopedState(
  remoteState: JfState,
  localState: JfState,
  scope: JfSyncScope,
): JfState {
  if (scope === 'finance') {
    return { ...localState, investments: remoteState.investments };
  }
  if (scope === 'investments') {
    return { ...remoteState, investments: localState.investments };
  }
  return localState;
}

/**
 * Sincroniza o estado da Jornada Financeira e de Investimentos com `jf_estado`
 * na Supabase, mesclando por escopo para evitar que edições em uma tela
 * sobrescrevam a outra e fazendo flush automático ao trocar de tela.
 */
export function useJornadaSync(
  user: User | null,
  localHydrated: boolean,
  state: JfState,
  onHydrateFromCloud: (cloudState: JfState) => void,
  scope: JfSyncScope = 'all',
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
  const latestStateRef = useRef<JfState>(state);
  const onHydrateRef = useRef(onHydrateFromCloud);
  const scopeRef = useRef<JfSyncScope>(scope);

  latestStateRef.current = state;
  onHydrateRef.current = onHydrateFromCloud;
  scopeRef.current = scope;

  const userId = user?.id ?? null;
  activeUserIdRef.current = userId;

  const cancelarDebounce = useCallback(() => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  }, []);

  const salvarNaNuvem = useCallback(
    async (targetUserId: string, stateToSave: JfState) => {
      if (!supabase) return;

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        pendingOfflineSaveRef.current = true;
        return;
      }

      const currentSeq = ++saveSequenceRef.current;
      const activeScope = scopeRef.current;
      const updatedAtIso = new Date().toISOString();

      try {
        let mergedToSave = stateToSave;

        // Ao salvar apenas um escopo (finance ou investments), mescla com a
        // versão mais recente da nuvem para não apagar mudanças da outra tela.
        if (activeScope !== 'all') {
          const { data: remoteRow, error: readError } = await supabase
            .from(TABLE_NAME)
            .select('state')
            .eq('user_id', targetUserId)
            .maybeSingle<Partial<JfEstadoRow>>();

          if (readError) {
            if (
              currentSeq === saveSequenceRef.current &&
              activeUserIdRef.current === targetUserId
            ) {
              pendingOfflineSaveRef.current = true;
            }
            return;
          }

          if (remoteRow?.state) {
            const remoteSanitized = sanitizeJfState(remoteRow.state);
            mergedToSave = mergeScopedState(
              remoteSanitized,
              stateToSave,
              activeScope,
            );
          }
        }

        const payload: JfEstadoRow = {
          user_id: targetUserId,
          state: mergedToSave as unknown as Record<string, unknown>,
          updated_at: updatedAtIso,
        };
        const { error } = await supabase
          .from(TABLE_NAME)
          .upsert(payload, { onConflict: 'user_id' });

        if (currentSeq !== saveSequenceRef.current) {
          return;
        }

        if (error) {
          if (activeUserIdRef.current === targetUserId) {
            pendingOfflineSaveRef.current = true;
          }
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
      if (!supabase || activeUserIdRef.current !== targetUserId) return;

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
          .select('user_id, state, updated_at')
          .eq('user_id', targetUserId)
          .maybeSingle<Partial<JfEstadoRow>>();

        if (activeUserIdRef.current !== targetUserId) return;

        if (error) {
          if (!onlyIfNewer) {
            hydratedUserIdRef.current = targetUserId;
            pendingInitialLoadRef.current = true;
          }
          return;
        }

        pendingInitialLoadRef.current = false;
        hydratedUserIdRef.current = targetUserId;

        if (data && data.state) {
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
          lastCloudUpdatedAtRef.current = remoteUpdatedAt;
          const remoteSanitized = sanitizeJfState(data.state);

          // Se o usuário já editou localmente antes do carregamento terminar,
          // preserva as alterações locais do escopo desta tela.
          const nextState = dirtyLocalRef.current
            ? mergeScopedState(
                remoteSanitized,
                latestStateRef.current,
                scopeRef.current,
              )
            : remoteSanitized;

          skipNextSaveRef.current = !dirtyLocalRef.current;
          onHydrateRef.current(nextState);
        } else if (!onlyIfNewer && hasLocalJfData(latestStateRef.current)) {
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

  // Carrega da nuvem quando o usuário muda ou o estado local fica pronto.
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

    if (!localHydrated) return;

    if (hydratedUserIdRef.current !== userId) {
      void carregarDaNuvem(userId, false);
    }
  }, [userId, localHydrated, cancelarDebounce, carregarDaNuvem]);

  // Agenda salvamento com debounce a cada alteração local.
  useEffect(() => {
    if (!userId || !supabase || !localHydrated) return;
    if (hydratedUserIdRef.current !== userId) return;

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
  }, [state, userId, localHydrated, cancelarDebounce, salvarNaNuvem]);

  // Flush automático ao sair da tela (desmontar) para não perder edição recente.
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

  // Reconexão, retorno de foco e sincronização instantânea entre abas abertas.
  useEffect(() => {
    if (!userId || !supabase || !localHydrated) return;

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
        event.key !== JF_STORAGE_KEY ||
        !event.newValue ||
        event.newValue === event.oldValue
      ) {
        return;
      }
      try {
        const parsed = JSON.parse(event.newValue) as unknown;
        const sanitized = sanitizeJfState(parsed);
        const nextState = dirtyLocalRef.current
          ? mergeScopedState(
              sanitized,
              latestStateRef.current,
              scopeRef.current,
            )
          : sanitized;
        skipNextSaveRef.current = !dirtyLocalRef.current;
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
  }, [userId, localHydrated, cancelarDebounce, carregarDaNuvem, salvarNaNuvem]);
}
