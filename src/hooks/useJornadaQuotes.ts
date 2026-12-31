import { useCallback, useEffect, useState } from 'react';
import type { JfInvestmentQuote } from '../types/jornada';
import { isValidTicker, normalizeTicker } from '../utils/jornadaInvestments';

const QUOTES_STORAGE_KEY = 'jornada-financeira-quotes-v1';

interface CachedQuotes {
  quotes: JfInvestmentQuote[];
  lastFetchedAt: string;
}

function loadCachedQuotes(): CachedQuotes {
  try {
    const raw = localStorage.getItem(QUOTES_STORAGE_KEY);
    if (!raw) return { quotes: [], lastFetchedAt: '' };
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') {
      return { quotes: [], lastFetchedAt: '' };
    }
    const obj = parsed as Record<string, unknown>;
    if (!Array.isArray(obj.quotes)) return { quotes: [], lastFetchedAt: '' };
    const safeQuotes: JfInvestmentQuote[] = [];
    for (const item of obj.quotes) {
      if (!item || typeof item !== 'object') continue;
      const r = item as Record<string, unknown>;
      if (typeof r.ticker !== 'string' || !isValidTicker(r.ticker)) continue;
      if (typeof r.price !== 'number' || !Number.isFinite(r.price) || r.price < 0) {
        continue;
      }
      safeQuotes.push({
        ticker: normalizeTicker(r.ticker),
        price: r.price,
        updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : '',
      });
    }
    return {
      quotes: safeQuotes,
      lastFetchedAt:
        typeof obj.lastFetchedAt === 'string' ? obj.lastFetchedAt : '',
    };
  } catch {
    return { quotes: [], lastFetchedAt: '' };
  }
}

function saveCachedQuotes(quotes: JfInvestmentQuote[], lastFetchedAt: string) {
  try {
    localStorage.setItem(
      QUOTES_STORAGE_KEY,
      JSON.stringify({ quotes, lastFetchedAt }),
    );
  } catch {
    // Ignora falha de cota do localStorage
  }
}

export interface UseJornadaQuotesResult {
  quotes: JfInvestmentQuote[];
  lastFetchedAt: string;
  loading: boolean;
  syncing: boolean;
  mutatingTicker: string | null;
  error: string | null;
  refresh: (force?: boolean) => Promise<boolean>;
  syncSheet: () => Promise<{ ok: boolean; message: string }>;
  addTicker: (rawTicker: string) => Promise<{ ok: boolean; message: string }>;
  deleteTicker: (rawTicker: string) => Promise<{ ok: boolean; message: string }>;
}

export function useJornadaQuotes(): UseJornadaQuotesResult {
  const [quotes, setQuotes] = useState<JfInvestmentQuote[]>(
    () => loadCachedQuotes().quotes,
  );
  const [lastFetchedAt, setLastFetchedAt] = useState<string>(
    () => loadCachedQuotes().lastFetchedAt,
  );
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [mutatingTicker, setMutatingTicker] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const applyQuotes = useCallback((nextQuotes: JfInvestmentQuote[]) => {
    const nowIso = new Date().toISOString();
    setQuotes(nextQuotes);
    setLastFetchedAt(nowIso);
    saveCachedQuotes(nextQuotes, nowIso);
  }, []);

  const refresh = useCallback(
    async (force = false): Promise<boolean> => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          force ? '/api/cotacoes?force=1' : '/api/cotacoes',
          { method: 'GET', cache: 'no-store' },
        );
        const data = (await res.json().catch(() => ({}))) as {
          quotes?: JfInvestmentQuote[];
          error?: string;
        };
        if (!res.ok || !Array.isArray(data.quotes)) {
          setError(
            data.error || 'Não foi possível buscar cotações da planilha agora.',
          );
          return false;
        }
        applyQuotes(data.quotes);
        return true;
      } catch {
        setError('Sem conexão com o servidor para atualizar as cotações.');
        return false;
      } finally {
        setLoading(false);
      }
    },
    [applyQuotes],
  );

  useEffect(() => {
    void refresh(false);
  }, [refresh]);

  const syncSheet = useCallback(async (): Promise<{
    ok: boolean;
    message: string;
  }> => {
    setSyncing(true);
    setError(null);
    try {
      const res = await fetch('/api/cotacoes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-requested-with': 'fetch',
        },
        body: JSON.stringify({ action: 'sync' }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        quotes?: JfInvestmentQuote[];
        error?: string;
      };

      if (!res.ok) {
        const msg = data.error ?? '';
        // Algumas versões antigas do Apps Script retornam "Ação ignorada" no sync
        if (/ignorad/i.test(msg)) {
          const ok = await refresh(true);
          return ok
            ? {
                ok: true,
                message: 'Cotações relidas direto da planilha.',
              }
            : {
                ok: false,
                message: 'Não foi possível reler a planilha agora.',
              };
        }
        setError(msg || 'Não foi possível sincronizar a planilha agora.');
        return {
          ok: false,
          message: msg || 'Não foi possível sincronizar a planilha agora.',
        };
      }

      if (Array.isArray(data.quotes)) {
        applyQuotes(data.quotes);
        return { ok: true, message: 'Planilha sincronizada com sucesso.' };
      }

      const ok = await refresh(true);
      return ok
        ? { ok: true, message: 'Planilha sincronizada e cotações atualizadas.' }
        : { ok: false, message: 'Sincronizou, mas não foi possível reler os valores.' };
    } catch {
      const message = 'Sem conexão com o servidor ao sincronizar a planilha.';
      setError(message);
      return { ok: false, message };
    } finally {
      setSyncing(false);
    }
  }, [applyQuotes, refresh]);

  const addTicker = useCallback(
    async (rawTicker: string): Promise<{ ok: boolean; message: string }> => {
      const ticker = normalizeTicker(rawTicker);
      if (!isValidTicker(ticker)) {
        return {
          ok: false,
          message:
            'Use apenas letras, números, ":", "." ou "-" (ex.: BVMF:PETR4 ou AAPL).',
        };
      }
      setMutatingTicker(ticker);
      setError(null);
      try {
        const res = await fetch('/api/cotacoes', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-requested-with': 'fetch',
          },
          body: JSON.stringify({ action: 'add', ticker }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          quotes?: JfInvestmentQuote[];
          error?: string;
        };
        if (!res.ok) {
          const message =
            data.error || `Não foi possível adicionar ${ticker} na planilha.`;
          setError(message);
          return { ok: false, message };
        }
        if (Array.isArray(data.quotes)) {
          applyQuotes(data.quotes);
        } else {
          await refresh(true);
        }
        return { ok: true, message: `${ticker} adicionado à planilha.` };
      } catch {
        const message = 'Sem conexão com o servidor ao adicionar o ticker.';
        setError(message);
        return { ok: false, message };
      } finally {
        setMutatingTicker(null);
      }
    },
    [applyQuotes, refresh],
  );

  const deleteTicker = useCallback(
    async (rawTicker: string): Promise<{ ok: boolean; message: string }> => {
      const ticker = normalizeTicker(rawTicker);
      if (!isValidTicker(ticker)) {
        return { ok: false, message: 'Ticker inválido.' };
      }
      setMutatingTicker(ticker);
      setError(null);
      try {
        const res = await fetch('/api/cotacoes', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-requested-with': 'fetch',
          },
          body: JSON.stringify({ action: 'delete', ticker }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          quotes?: JfInvestmentQuote[];
          error?: string;
        };
        if (!res.ok) {
          const message =
            data.error || `Não foi possível remover ${ticker} da planilha.`;
          setError(message);
          return { ok: false, message };
        }
        if (Array.isArray(data.quotes)) {
          applyQuotes(data.quotes);
        } else {
          setQuotes((prev) => {
            const next = prev.filter((q) => q.ticker !== ticker);
            saveCachedQuotes(next, new Date().toISOString());
            return next;
          });
        }
        return { ok: true, message: `${ticker} removido da planilha.` };
      } catch {
        const message = 'Sem conexão com o servidor ao remover o ticker.';
        setError(message);
        return { ok: false, message };
      } finally {
        setMutatingTicker(null);
      }
    },
    [applyQuotes],
  );

  return {
    quotes,
    lastFetchedAt,
    loading,
    syncing,
    mutatingTicker,
    error,
    refresh,
    syncSheet,
    addTicker,
    deleteTicker,
  };
}
