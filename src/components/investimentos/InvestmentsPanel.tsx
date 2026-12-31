import { useMemo, useState, type FormEvent } from 'react';
import { Search } from 'lucide-react';
import { useJornadaQuotes } from '../../hooks/useJornadaQuotes';
import type { JfInvestmentPosition } from '../../types/jornada';
import {
  classifyTicker,
  computePositionValuation,
  findUsdBrlRate,
  formatQuantity,
  type JfAssetGroup,
  parseQuantityInput,
} from '../../utils/jornadaInvestments';
import { SegmentedTabs, type SegmentedTabOption } from '../SegmentedTabs';
import { InvestmentsAssetRow } from './InvestmentsAssetRow';
import { InvestmentsHeaderCard } from './InvestmentsHeaderCard';
import {
  type ClassSummaryItem,
  computeNextQuantity,
  type EnrichedInvestmentItem,
  type GroupFilter,
  type QtyEditMode,
  roundQty,
} from './investmentsHelpers';
import { InvestmentsSummary } from './InvestmentsSummary';

interface JornadaInvestmentsProps {
  positions: JfInvestmentPosition[];
  onSavePosition: (position: JfInvestmentPosition) => void;
  onNotify?: (message: string) => void;
}

const FILTER_OPTIONS: readonly SegmentedTabOption<GroupFilter>[] = [
  { value: 'all', label: 'Todos' },
  { value: 'acao_br', label: 'Ações BR' },
  { value: 'fii', label: 'FIIs' },
  { value: 'exterior', label: 'Exterior' },
  { value: 'cripto', label: 'Cripto' },
];

const CLASS_SUMMARY_META: readonly Omit<
  ClassSummaryItem,
  'valueBrlCents' | 'count' | 'pct'
>[] = [
  {
    group: 'acao_br',
    label: 'Ações BR',
    barClass: 'bg-blue-600',
    dotClass: 'bg-blue-600',
  },
  {
    group: 'fii',
    label: 'FIIs',
    barClass: 'bg-emerald-600',
    dotClass: 'bg-emerald-600',
  },
  {
    group: 'exterior',
    label: 'Exterior',
    barClass: 'bg-violet-600',
    dotClass: 'bg-violet-600',
  },
  {
    group: 'cripto',
    label: 'Cripto',
    barClass: 'bg-amber-500',
    dotClass: 'bg-amber-500',
  },
];

export function JornadaInvestments({
  positions,
  onSavePosition,
  onNotify,
}: JornadaInvestmentsProps) {
  const {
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
  } = useJornadaQuotes();

  const [filter, setFilter] = useState<GroupFilter>('all');
  const [search, setSearch] = useState('');

  const [addFormOpen, setAddFormOpen] = useState(false);
  const [newTickerInput, setNewTickerInput] = useState('');
  const [newQtyInput, setNewQtyInput] = useState('');
  const [addFormError, setAddFormError] = useState<string | null>(null);

  const [editingTicker, setEditingTicker] = useState<string | null>(null);
  const [qtyEditMode, setQtyEditMode] = useState<QtyEditMode>('add');
  const [qtyInput, setQtyInput] = useState('');
  const [positionError, setPositionError] = useState<string | null>(null);

  const [confirmDeleteTicker, setConfirmDeleteTicker] = useState<string | null>(
    null,
  );

  const usdBrlRate = useMemo(() => findUsdBrlRate(quotes), [quotes]);

  const positionByTicker = useMemo(() => {
    const map = new Map<string, JfInvestmentPosition>();
    for (const pos of positions) {
      map.set(pos.ticker, pos);
    }
    return map;
  }, [positions]);

  const enrichedQuotes = useMemo<EnrichedInvestmentItem[]>(() => {
    return quotes
      .map((quote) => {
        const meta = classifyTicker(quote.ticker);
        const position = positionByTicker.get(quote.ticker);
        const valuation = computePositionValuation(quote, position, usdBrlRate);
        return { quote, meta, position, valuation };
      })
      .filter((item) => item.meta.group !== 'cambio')
      .sort((a, b) => {
        const aHas = (a.position?.quantity ?? 0) > 0 ? 1 : 0;
        const bHas = (b.position?.quantity ?? 0) > 0 ? 1 : 0;
        if (aHas !== bHas) return bHas - aHas;
        if (
          a.valuation.currentValueBrlCents !== b.valuation.currentValueBrlCents
        ) {
          return (
            b.valuation.currentValueBrlCents - a.valuation.currentValueBrlCents
          );
        }
        return a.meta.shortTicker.localeCompare(b.meta.shortTicker);
      });
  }, [quotes, positionByTicker, usdBrlRate]);

  const latestQuoteUpdate = useMemo(() => {
    let newest = '';
    for (const q of quotes) {
      if (q.updatedAt && q.updatedAt > newest) newest = q.updatedAt;
    }
    return newest || lastFetchedAt;
  }, [quotes, lastFetchedAt]);

  const totals = useMemo(() => {
    let totalValueBrlCents = 0;
    let positionedCount = 0;
    const byGroup: Record<
      Exclude<JfAssetGroup, 'cambio'>,
      { valueBrlCents: number; count: number }
    > = {
      acao_br: { valueBrlCents: 0, count: 0 },
      fii: { valueBrlCents: 0, count: 0 },
      exterior: { valueBrlCents: 0, count: 0 },
      cripto: { valueBrlCents: 0, count: 0 },
    };

    for (const item of enrichedQuotes) {
      const qty = item.position?.quantity ?? 0;
      if (qty > 0 && !item.valuation.missingFxRate) {
        positionedCount += 1;
        totalValueBrlCents += item.valuation.currentValueBrlCents;
        if (item.meta.group !== 'cambio') {
          byGroup[item.meta.group].valueBrlCents +=
            item.valuation.currentValueBrlCents;
          byGroup[item.meta.group].count += 1;
        }
      }
    }

    const classes: ClassSummaryItem[] = CLASS_SUMMARY_META.map((meta) => {
      const entry = byGroup[meta.group];
      const pct =
        totalValueBrlCents > 0
          ? (entry.valueBrlCents / totalValueBrlCents) * 100
          : 0;
      return {
        ...meta,
        valueBrlCents: entry.valueBrlCents,
        count: entry.count,
        pct,
      };
    });

    return {
      totalValueBrlCents,
      positionedCount,
      totalAssetsCount: enrichedQuotes.length,
      classes,
    };
  }, [enrichedQuotes]);

  const visibleItems = useMemo(() => {
    const query = search.trim().toUpperCase();
    return enrichedQuotes.filter((item) => {
      if (filter !== 'all' && item.meta.group !== filter) {
        return false;
      }
      if (query) {
        return (
          item.quote.ticker.includes(query) ||
          item.meta.shortTicker.includes(query) ||
          item.meta.label.toUpperCase().includes(query)
        );
      }
      return true;
    });
  }, [enrichedQuotes, filter, search]);

  const openPositionEditor = (ticker: string) => {
    setEditingTicker(ticker);
    setConfirmDeleteTicker(null);
    setPositionError(null);
    setQtyEditMode('add');
    setQtyInput('');
  };

  const closePositionEditor = () => {
    setEditingTicker(null);
    setPositionError(null);
    setQtyInput('');
  };

  const handleSelectEditMode = (nextMode: QtyEditMode, currentQty: number) => {
    setQtyEditMode(nextMode);
    setPositionError(null);
    if (nextMode === 'set') {
      setQtyInput(currentQty > 0 ? String(currentQty).replace('.', ',') : '');
    } else {
      setQtyInput('');
    }
  };

  const handleSavePositionSubmit = (
    e: FormEvent,
    ticker: string,
    currency: 'BRL' | 'USD',
    currentQty: number,
  ) => {
    e.preventDefault();
    const parsedInput = parseQuantityInput(qtyInput);
    if (parsedInput === null) {
      setPositionError('Informe uma quantidade válida (ex.: 1, 10 ou 0,25).');
      return;
    }
    if (qtyEditMode !== 'set' && parsedInput === 0) {
      setPositionError(
        qtyEditMode === 'add'
          ? 'Informe quanto deseja somar.'
          : 'Informe quanto deseja remover.',
      );
      return;
    }
    const nextQty = computeNextQuantity(currentQty, parsedInput, qtyEditMode);
    onSavePosition({ ticker, quantity: nextQty, currency });
    setEditingTicker(null);
    setQtyInput('');
    setPositionError(null);
    onNotify?.(
      nextQty > 0
        ? `${ticker} atualizado: ${formatQuantity(nextQty)} un (salvo na nuvem).`
        : `Posição de ${ticker} zerada.`,
    );
  };

  const handleAddTickerSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAddFormError(null);
    const parsedInitialQty = newQtyInput.trim()
      ? parseQuantityInput(newQtyInput)
      : 0;
    if (parsedInitialQty === null) {
      setAddFormError('Quantidade inicial inválida (ex.: 10 ou 0,25).');
      return;
    }
    const normalized = newTickerInput.trim().toUpperCase().replace(/\s+/g, '');
    const res = await addTicker(normalized);
    if (!res.ok) {
      setAddFormError(res.message);
      return;
    }
    if (parsedInitialQty > 0) {
      const meta = classifyTicker(normalized);
      onSavePosition({
        ticker: normalized,
        quantity: roundQty(parsedInitialQty),
        currency: meta.currency,
      });
    }
    setNewTickerInput('');
    setNewQtyInput('');
    setAddFormOpen(false);
    onNotify?.(
      parsedInitialQty > 0
        ? `${normalized} adicionado com ${formatQuantity(roundQty(parsedInitialQty))} un.`
        : res.message,
    );
  };

  const handleSync = async () => {
    const res = await syncSheet();
    onNotify?.(res.message);
  };

  const handleRefresh = async () => {
    const ok = await refresh(true);
    if (ok) onNotify?.('Cotações atualizadas da planilha.');
  };

  const handleConfirmDelete = async (ticker: string) => {
    const res = await deleteTicker(ticker);
    setConfirmDeleteTicker(null);
    if (res.ok) {
      const existing = positionByTicker.get(ticker);
      if (existing) {
        onSavePosition({ ...existing, quantity: 0 });
      }
    }
    onNotify?.(res.message);
  };

  return (
    <div className="space-y-5">
      <InvestmentsHeaderCard
        usdBrlRate={usdBrlRate}
        latestQuoteUpdate={latestQuoteUpdate}
        loading={loading}
        syncing={syncing}
        mutatingTicker={mutatingTicker}
        error={error}
        addFormOpen={addFormOpen}
        newTickerInput={newTickerInput}
        newQtyInput={newQtyInput}
        addFormError={addFormError}
        onRefresh={handleRefresh}
        onSync={handleSync}
        onToggleAddForm={() => {
          setAddFormOpen((v) => !v);
          setAddFormError(null);
        }}
        onCloseAddForm={() => {
          setAddFormOpen(false);
          setAddFormError(null);
        }}
        onNewTickerChange={setNewTickerInput}
        onNewQtyChange={setNewQtyInput}
        onAddSubmit={handleAddTickerSubmit}
      />

      <InvestmentsSummary
        totalValueBrlCents={totals.totalValueBrlCents}
        positionedCount={totals.positionedCount}
        totalAssetsCount={totals.totalAssetsCount}
        classes={totals.classes}
        filter={filter}
        onFilterChange={setFilter}
      />

      {/* Filtros (padrão SegmentedTabs) e busca */}
      <section className="space-y-3">
        <div className="flex justify-center min-w-0">
          <SegmentedTabs
            options={FILTER_OPTIONS}
            value={filter}
            onChange={setFilter}
            ariaLabel="Filtrar ativos por classe"
            roleMode="tablist"
          />
        </div>

        <div className="flex justify-end">
          <div className="relative w-full sm:w-72">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar ticker..."
              className="w-full min-h-[38px] rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>
        </div>
      </section>

      {/* Lista de cotações */}
      <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
        {loading && enrichedQuotes.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Carregando cotações da planilha Google...
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            {enrichedQuotes.length === 0
              ? 'Nenhum ativo encontrado na planilha.'
              : 'Nenhum ativo corresponde aos filtros selecionados.'}
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {visibleItems.map((item) => {
              const ticker = item.quote.ticker;
              const isEditing = editingTicker === ticker;
              const isDeleting = confirmDeleteTicker === ticker;

              return (
                <InvestmentsAssetRow
                  key={ticker}
                  item={item}
                  usdBrlRate={usdBrlRate}
                  totalValueBrlCents={totals.totalValueBrlCents}
                  isEditing={isEditing}
                  isDeleting={isDeleting}
                  isMutating={mutatingTicker === ticker}
                  qtyEditMode={qtyEditMode}
                  qtyInput={qtyInput}
                  positionError={positionError}
                  onToggleEdit={() =>
                    isEditing
                      ? closePositionEditor()
                      : openPositionEditor(ticker)
                  }
                  onCloseEdit={closePositionEditor}
                  onSelectEditMode={handleSelectEditMode}
                  onQtyInputChange={setQtyInput}
                  onSavePosition={handleSavePositionSubmit}
                  onToggleDelete={() => {
                    setEditingTicker(null);
                    setConfirmDeleteTicker(isDeleting ? null : ticker);
                  }}
                  onCancelDelete={() => setConfirmDeleteTicker(null)}
                  onConfirmDelete={handleConfirmDelete}
                />
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
