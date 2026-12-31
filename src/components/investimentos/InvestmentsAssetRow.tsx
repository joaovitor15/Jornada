import type { FormEvent } from 'react';
import { Check, Minus, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  formatQuantity,
  formatQuotePrice,
  parseQuantityInput,
} from '../../utils/jornadaInvestments';
import { formatCurrencyCents } from '../../utils/jornadaMath';
import { SegmentedTabs, type SegmentedTabOption } from '../SegmentedTabs';
import {
  computeNextQuantity,
  formatUpdatedAt,
  type EnrichedInvestmentItem,
  type QtyEditMode,
} from './investmentsHelpers';

const QTY_MODE_OPTIONS: readonly SegmentedTabOption<QtyEditMode>[] = [
  {
    value: 'add',
    label: 'Somar',
    icon: <Plus className="w-3.5 h-3.5" aria-hidden="true" />,
  },
  {
    value: 'remove',
    label: 'Remover',
    icon: <Minus className="w-3.5 h-3.5" aria-hidden="true" />,
  },
  {
    value: 'set',
    label: 'Ajustar',
    icon: <Pencil className="w-3 h-3" aria-hidden="true" />,
  },
];

interface InvestmentsAssetRowProps {
  item: EnrichedInvestmentItem;
  usdBrlRate: number | null;
  totalValueBrlCents: number;
  isEditing: boolean;
  isDeleting: boolean;
  isMutating: boolean;
  qtyEditMode: QtyEditMode;
  qtyInput: string;
  positionError: string | null;
  onToggleEdit: () => void;
  onCloseEdit: () => void;
  onSelectEditMode: (nextMode: QtyEditMode, currentQty: number) => void;
  onQtyInputChange: (value: string) => void;
  onSavePosition: (
    e: FormEvent,
    ticker: string,
    currency: 'BRL' | 'USD',
    currentQty: number,
  ) => void;
  onToggleDelete: () => void;
  onCancelDelete: () => void;
  onConfirmDelete: (ticker: string) => void;
}

export function InvestmentsAssetRow({
  item,
  usdBrlRate,
  totalValueBrlCents,
  isEditing,
  isDeleting,
  isMutating,
  qtyEditMode,
  qtyInput,
  positionError,
  onToggleEdit,
  onCloseEdit,
  onSelectEditMode,
  onQtyInputChange,
  onSavePosition,
  onToggleDelete,
  onCancelDelete,
  onConfirmDelete,
}: InvestmentsAssetRowProps) {
  const { quote, meta, position, valuation } = item;
  const currentQty = position?.quantity ?? 0;
  const hasPosition = currentQty > 0;

  const parsedPreview =
    isEditing && qtyInput.trim() ? parseQuantityInput(qtyInput) : null;
  const previewNextQty =
    parsedPreview !== null
      ? computeNextQuantity(currentQty, parsedPreview, qtyEditMode)
      : null;
  const previewBrlCents =
    previewNextQty !== null && !valuation.missingFxRate
      ? Math.round(valuation.currentPriceBrlCents * previewNextQty)
      : null;

  return (
    <li className="p-3.5 sm:px-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="min-w-0 flex items-center gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-sm font-bold text-slate-900">
                {meta.shortTicker}
              </span>
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${meta.badgeClass}`}
              >
                {meta.label}
              </span>
              {hasPosition && (
                <span className="text-[11px] font-mono tabular-nums font-semibold text-slate-600">
                  {formatQuantity(currentQty)} un
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 font-mono mt-0.5 truncate">
              {quote.ticker} · {formatUpdatedAt(quote.updatedAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
          <div className="text-left sm:text-right">
            <p className="font-mono tabular-nums text-sm font-bold text-slate-900">
              {formatQuotePrice(quote.price, meta.currency)}
            </p>
            {meta.currency === 'USD' && usdBrlRate !== null && (
              <p className="font-mono tabular-nums text-[11px] text-slate-500">
                ≈ {formatCurrencyCents(valuation.currentPriceBrlCents)}
              </p>
            )}
          </div>

          {hasPosition && (
            <div className="text-right pl-3 border-l border-slate-200 min-w-[100px]">
              <p className="font-mono tabular-nums text-sm font-bold text-slate-900">
                {valuation.missingFxRate
                  ? '—'
                  : formatCurrencyCents(valuation.currentValueBrlCents)}
              </p>
              {!valuation.missingFxRate && totalValueBrlCents > 0 && (
                <p className="font-mono tabular-nums text-[11px] text-slate-500">
                  {(
                    (valuation.currentValueBrlCents / totalValueBrlCents) *
                    100
                  )
                    .toFixed(1)
                    .replace('.', ',')}
                  % da carteira
                </p>
              )}
            </div>
          )}

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onToggleEdit}
              aria-label={`Editar quantidade de ${meta.shortTicker}`}
              className={`min-h-[34px] px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                isEditing
                  ? 'bg-blue-50 border-blue-200 text-blue-700'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-white'
              }`}
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden md:inline">Quantidade</span>
            </button>

            <button
              type="button"
              onClick={onToggleDelete}
              disabled={isMutating}
              aria-label={`Remover ${meta.shortTicker} da planilha`}
              className="min-h-[34px] w-[34px] rounded-lg border border-slate-200 bg-slate-50 hover:bg-red-50 hover:border-red-200 hover:text-red-700 text-slate-500 inline-flex items-center justify-center cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {isEditing && (
        <form
          onSubmit={(e) =>
            onSavePosition(e, quote.ticker, meta.currency, currentQty)
          }
          className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SegmentedTabs
              options={QTY_MODE_OPTIONS}
              value={qtyEditMode}
              onChange={(nextMode) => onSelectEditMode(nextMode, currentQty)}
              ariaLabel="Modo de atualização da quantidade"
              roleMode="group"
              align="start"
              fullWidth={false}
            />

            <span className="text-xs font-mono tabular-nums text-slate-600">
              Atual: <strong>{formatQuantity(currentQty)} un</strong>
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end gap-2.5">
            <div className="flex-1 sm:max-w-[240px]">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {qtyEditMode === 'add'
                  ? 'Quantidade comprada (+)'
                  : qtyEditMode === 'remove'
                    ? 'Quantidade vendida (−)'
                    : 'Nova quantidade total (=)'}
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={qtyInput}
                onChange={(e) => onQtyInputChange(e.target.value)}
                placeholder="0"
                className="w-full min-h-[38px] rounded-lg border border-slate-300 bg-white px-3 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
            </div>

            {previewNextQty !== null && (
              <div className="text-xs font-mono tabular-nums text-slate-700 pb-2">
                {qtyEditMode === 'add'
                  ? `${formatQuantity(currentQty)} + ${formatQuantity(parsedPreview ?? 0)} = `
                  : qtyEditMode === 'remove'
                    ? `${formatQuantity(currentQty)} − ${formatQuantity(parsedPreview ?? 0)} = `
                    : 'Novo total: '}
                <strong className="text-slate-900">
                  {formatQuantity(previewNextQty)} un
                </strong>
                {previewBrlCents !== null && (
                  <span className="text-slate-500">
                    {' '}
                    · ≈ {formatCurrencyCents(previewBrlCents)}
                  </span>
                )}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 sm:ml-auto">
              <button
                type="button"
                onClick={onCloseEdit}
                className="min-h-[38px] px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="min-h-[38px] px-3.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white inline-flex items-center gap-1 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Salvar</span>
              </button>
            </div>
          </div>

          {positionError && (
            <p className="text-xs text-red-600">{positionError}</p>
          )}
        </form>
      )}

      {isDeleting && (
        <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span className="text-xs font-medium text-red-900">
            Remover <strong className="font-mono">{quote.ticker}</strong> da
            planilha Google?
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onCancelDelete}
              className="min-h-[32px] px-3 rounded-lg border border-red-200 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={isMutating}
              onClick={() => onConfirmDelete(quote.ticker)}
              className="min-h-[32px] px-3 rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-60 text-xs font-semibold text-white cursor-pointer"
            >
              {isMutating ? 'Removendo...' : 'Confirmar'}
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
